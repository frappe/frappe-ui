import { ref, inject, computed, watch, reactive, onUnmounted } from 'vue'
import { isTargetEditable } from '#composables/useKeyboardShortcut.ts'
import { activeEvent, hoveredEvent } from './composables/useCalendarData'
import { colorMap } from './calendarUtils'
import {
  CALENDAR_ACTIONS_KEY,
  CALENDAR_CONFIG_KEY,
  type CalendarColor,
  type CalendarEvent,
} from './types'

/**
 * The roles of a colour the palette does not know — a calendar carrying its own,
 * set wherever its owner set it, rather than one of the seven names this library
 * ships.
 *
 * The fills are the colour mixed into `--surface-base`, a wash of it on
 * whatever the page's own ground is, and the words and outline the colour mixed
 * into `--ink-gray-9`, so both follow the theme without the colour having to
 * know there is one. The amounts are the most colour that still holds the
 * palette's contrast for any colour, a bright yellow included: words at 4.5:1
 * on the fill, its hover and the ground, the outline at 3:1 on the ground.
 *
 * It used to fall back to green, which said the calendar was a calendar and
 * nothing about which.
 */
const derivedColor = (value: string): CalendarColor => ({
  color: value,
  border: value,
  line: `color-mix(in srgb, ${value} 60%, var(--ink-gray-9))`,
  title: `color-mix(in srgb, ${value} 35%, var(--ink-gray-9))`,
  subtext: `color-mix(in srgb, ${value} 45%, var(--ink-gray-9))`,
  muted: `color-mix(in srgb, ${value} 45%, var(--ink-gray-9))`,
  bg: `color-mix(in srgb, ${value} 16%, var(--surface-base))`,
  bgActive: `color-mix(in srgb, ${value} 24%, var(--surface-base))`,
})

const legacyColorNamesByHex: Record<string, keyof typeof colorMap> = {
  '#db7706': 'amber',
  '#6846e3': 'violet',
  '#e34aa6': 'pink',
  '#3bbde5': 'cyan',
  '#0289f7': 'blue',
  '#e86c13': 'orange',
  '#30a66d': 'green',
}

export const isAnyPopoverOpen = ref(false)

export function useEventBase(props: { event: CalendarEvent; date: Date }) {
  const config = inject(CALENDAR_CONFIG_KEY)!
  const calendarActions = inject(CALENDAR_ACTIONS_KEY)!

  if (!config || !calendarActions) {
    throw new Error(
      'Calendar event components must be rendered inside Calendar.',
    )
  }

  const calendarEvent = ref(props.event)
  const updatedEvent = reactive({ ...props.event })

  watch(
    () => props.event,
    (newVal) => {
      updatedEvent.fromTime = newVal.fromTime
      updatedEvent.toTime = newVal.toTime
      updatedEvent.fromDate = newVal.fromDate
      updatedEvent.toDate = newVal.toDate
      updatedEvent.fromDateTime = newVal.fromDate + ' ' + newVal.fromTime
      updatedEvent.toDateTime = newVal.toDate + ' ' + newVal.toTime
      calendarEvent.value = newVal
    },
    { deep: true },
  )

  // ── Theming ──────────────────────────────────────────────────────────────

  // The palette is tokens, so one map serves both themes.
  function color(colorValue?: string): CalendarColor {
    if (!colorValue?.startsWith('#'))
      return colorMap[colorValue || 'green'] || colorMap['green']!
    const legacyColorName = legacyColorNamesByHex[colorValue.toLowerCase()]
    if (legacyColorName) return colorMap[legacyColorName]!
    return derivedColor(colorValue)
  }

  const eventBgStyle = computed(() => {
    const _color = color(props.event.color || 'green')
    return {
      '--bg': _color.bg,
      '--title': _color.title,
      '--subtext': _color.subtext,
      '--muted': _color.muted,
      '--line': _color.line,
      '--bg-active': _color.bgActive,
      // The open event's wash mixes it in.
      '--border': _color.border,
    }
  })

  // ── Delete shortcut ──────────────────────────────────────────────────────

  function registerDeleteShortcut() {
    if (!config.isEditMode || !config.enableShortcuts) return
    document.addEventListener('keydown', handleDeleteShortcut)
  }

  function unregisterDeleteShortcut() {
    document.removeEventListener('keydown', handleDeleteShortcut)
  }

  // `close` is the ordinary way out, but it never comes if the event goes away
  // with its popover still open — which is exactly what the shortcut itself
  // does: the delete drops the event, the pill unmounts, and the listener would
  // outlive the component that owns it.
  onUnmounted(unregisterDeleteShortcut)

  const eventKey = () => props.event.id || props.event.name || ''
  const isHovered = computed(
    () => !!hoveredEvent.value && hoveredEvent.value == eventKey(),
  )
  let isPointerOn = false

  function handleEventMouseEnter() {
    isPointerOn = true
    hoveredEvent.value = eventKey()
  }

  function handleEventMouseLeave() {
    isPointerOn = false
    if (hoveredEvent.value == eventKey()) hoveredEvent.value = ''
  }

  // A piece can go with the pointer still on it — deleted, or moved by a drag
  // into another row — and then hears no `mouseleave`. Its event would stay lit
  // wherever else it is drawn until the pointer next crossed one of them.
  onUnmounted(() => {
    if (isPointerOn) handleEventMouseLeave()
  })

  // Asked of the document, so it hears keys that are owed to something else:
  // Backspace in a text field is an edit, not a delete, and swallowing it there
  // leaves the field looking uneditable. An overlay is not excluded the way the
  // view shortcuts exclude one, since an open popover is exactly when this
  // listener is meant to be live.
  function handleDeleteShortcut(e: KeyboardEvent) {
    if (e.key !== 'Delete' && e.key !== 'Backspace') return
    if (isTargetEditable(e)) return

    e.preventDefault()
    handleEventDelete()
  }

  // ── Click / edit / delete ────────────────────────────────────────────────

  const preventClick = ref(false)
  let clickTimer: ReturnType<typeof setTimeout> | null = null

  function handleEventClick(
    e: MouseEvent,
    togglePopover: () => void,
    isPopoverOpen?: boolean,
  ) {
    isAnyPopoverOpen.value = false
    if (preventClick.value) {
      preventClick.value = false
      return
    }
    if (e.detail !== 1) return

    // Marked at once, not after the wait below: the wait only decides whether
    // the click opens the event or edits it, and either way this is the event
    // the reader reached for. Marked after it, the pill under the pointer sat
    // unchanged for a fifth of a second, which read as a click that missed.
    markActive()

    const open = () => {
      if (calendarActions.props.onClick)
        calendarActions.props.onClick({
          e,
          calendarEvent: calendarEvent.value,
        })
      else {
        togglePopover()
        isAnyPopoverOpen.value = !isPopoverOpen
      }
    }

    // The wait is for a second click, not for its own sake: it is what lets a
    // double click edit instead of open. Where nothing answers a double click —
    // no `onDblClick`, and editing turned off, which is how a phone is set up —
    // there is nothing to wait for, and 200ms of nothing between a tap and the
    // sheet it opens is the whole of what the surface feels like.
    if (!calendarActions.props.onDblClick && !config.isEditMode) {
      open()
      return
    }

    clickTimer = setTimeout(open, 200)
  }

  /**
   * The event the reader last reached for, which the Agenda draws as a raised
   * card. Set here rather than left to the host: a host with its own `onClick`
   * — a detail panel of its own, say — would otherwise get no selection at all.
   * `activeEvent` is exported, so a host can still move or clear it.
   */
  function markActive() {
    activeEvent.value = eventKey()
  }

  const showEventModal = ref(false)

  function handleEventEdit(e: MouseEvent | null = null) {
    e && (e.cancelBubble = true)
    if (clickTimer) clearTimeout(clickTimer)
    if (calendarActions.props.onDblClick) {
      calendarActions.props.onDblClick({
        e,
        calendarEvent: calendarEvent.value,
      })
      return
    }
    if (!config.isEditMode) return
    showEventModal.value = true
  }

  function handleEventDelete() {
    calendarActions.deleteEvent(calendarEvent.value.id)
  }

  return {
    activeEvent,
    config,
    calendarActions,
    calendarEvent,
    updatedEvent,
    eventIcons: config.eventIcons,
    showEventModal,
    eventBgStyle,
    markActive,
    isHovered,
    handleEventMouseEnter,
    handleEventMouseLeave,
    preventClick,
    handleEventClick,
    handleEventEdit,
    handleEventDelete,
    registerDeleteShortcut,
    unregisterDeleteShortcut,
  }
}
