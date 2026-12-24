<template>
  <!-- The cut between this pill and each event it is drawn over: a rounded
       rect 2px larger than this pill on every side, in the page's own
       colour, clipped to the exact rounded shape of the pill beneath — so what
       shows is a ring of even width, only where it lies on the other event,
       and never on the grid. Its own element rather than a shadow on the pill:
       a shadow falls on whatever is beside the pill and cannot be told to stop
       at another's edge. Before the pill in the DOM and after the one beneath,
       which is where the pill's fill covers the ring's inside and the other
       pill's fill shows through the ring's outside. -->
  <div
    v-for="cut in cuts"
    :key="cut.id"
    class="pointer-events-none absolute inset-0"
    :style="{ clipPath: cut.clip }"
  >
    <div class="absolute bg-surface-base" :style="cut.ring" />
  </div>
  <CalendarEventPopover
    v-model:open="isPopoverOpen"
    :side="popoverSide"
    :calendar-event="calendarEvent"
    :date="date"
    @open="registerDeleteShortcut"
    @close="unregisterDeleteShortcut"
    @edit="handleEventEdit"
    @delete="handleEventDelete"
  >
    <!-- The positioning wrapper is explicit: the popover's trigger is as-child
         and renders no wrapper of its own. -->
    <div class="flex" :style="containerStyle">
      <!-- Flat: the tint is the event and its calendar, and a drop
           shadow under each one made a grid of hours look like a pile of
           cards. What the shadow was really doing — telling two overlapping
           events of one calendar apart — an event laid over another does,
           by carrying a ring of the page's own colour, so the edge it lands
           on is a cut rather than a join.

           .stop as well as .prevent on the click below: the grid cell under
           this pill reads a click as "make an event here", and a click on an
           event is not that. It was covered up rather than handled — a pill
           that opens a popover sets isAnyPopoverOpen, which the cell then
           declines on — so it surfaced only where the popover never opens,
           which is a phone: every tap on an event opened a new-event form
           behind the sheet it had just asked for. -->
      <div
        ref="eventRef"
        class="event mx-px cursor-pointer rounded-4 transition-all duration-75 shrink-0"
        :class="{
          // An all-day pill is read as a row of the day's own list, so it is
          // exactly the height of one — a lane's — rather than as tall as its
          // own padding and line happen to come to. The week's lane is the
          // shorter of the two: a bar there is one line read across the row,
          // where the day's pill stands in a stack of them. A timed pill is as
          // tall as its event is long, and only needs a floor to stay legible
          // when that is minutes.
          'h-full': isAllDay && !!bar,
          'h-7': isAllDay && !bar,
          'min-h-6': !isAllDay,
          active: activeEvent == (props.event?.id || props.event?.name),
          hovered: isHovered,
          'rounded-s-none': bar && !bar.isStart,
          'rounded-e-none': bar && !bar.isEnd,
          'rounded-b-none': !isAllDay && props.event.segIsEnd === false,
          'rounded-t-none': !isAllDay && props.event.segIsStart === false,
          'event-draft': !!props.event.isDraft,
          'event-declined': !props.event.isDraft && !!props.event.isDeclined,
          'event-unanswered':
            !props.event.isDraft &&
            !props.event.isDeclined &&
            !!props.event.isUnanswered,
        }"
        :style="innerStyle"
        @mouseenter="handleEventMouseEnter"
        @mouseleave="handleEventMouseLeave"
        @click.stop.prevent="
          handleEventClick($event, () => (isPopoverOpen = !isPopoverOpen))
        "
        @dblclick.prevent="handleEventEdit($event)"
        @mousedown="
          handleRepositionMouseDown(
            $event,
            isPopoverOpen,
            () => (isPopoverOpen = false),
          )
        "
      >
        <div class="flex h-full" :class="padClass">
          <!-- An all-day pill is one line in a box built to hold it, so the
               line sits in the middle of the box: a 20px line 2px inside a
               24px bar has nowhere else to be, and asking for the top left it
               a pixel high at the least convenient moment. A timed pill is as
               tall as its event, which is usually taller than what it has to
               say, and that starts at the top. -->
          <!-- `min-w-0 flex-1`: as wide as the row has room for, whatever
               is in it. Its width is what the floors below are read against,
               and read off a box sized to its content, a title hidden for
               want of room left the box no width, no width read as not yet
               measured, the title came back, and the pill blinked. -->
          <div
            ref="contentRef"
            class="relative flex h-full min-w-0 flex-1 select-none overflow-hidden"
            :class="[isAllDay ? 'items-center' : 'items-start', 'gap-1']"
          >
            <!-- One line of the title's own face tall, the icon centred in
                 it, so it sits on the title's first line whatever the tier
                 sets that line at: at the top of a line of 18 or 20px it
                 stood one to two pixels high of the words beside it. Not on a
                 tight pill: a phone's column is 31px inside its padding, the
                 icon and its gap took 22 of it, and the calendar's colour says
                 what the icon would. -->
            <div
              v-if="config.showIcon && eventIcon && !isTight"
              class="event-subtitle flex h-[1lh] shrink-0 items-center"
              :class="titleTypeClass"
            >
              <component :is="eventIcon" class="h-4 w-4" />
            </div>
            <!-- A short event has one line's worth of height, so the time
                 sits beside the title there instead of under it, where it
                 would be cut off. -->
            <div
              class="flex min-w-0 overflow-hidden"
              :class="
                isCompact ? 'items-baseline gap-1.5' : 'w-full flex-col gap-0.5'
              "
            >
              <!-- Title and time in the calendar's own colour, which is all
                   that says which calendar the event is in. Declined: struck
                   through, a step lighter. See the colours in style.css. -->
              <!-- `break-words` so a word wider than the pill breaks and
                   carries on underneath rather than running off the edge and
                   being clipped: at a tight pill's width most titles have a
                   word in them that no line can hold, and half of one against
                   the pill's edge reads as a rendering fault where a broken
                   one reads as a word that did not fit. It costs nothing
                   where a line does hold, which is every wider pill. -->
              <!-- Not drawn at all where the row has no room for even a
                   letter and an ellipsis — see `showTitle` — since what a
                   narrower row shows is the sliver of a letter, which reads
                   as a fault, and an empty pill reads as a pill too narrow
                   to say anything, which it is. -->
              <p
                v-if="showTitle"
                ref="eventTitleRef"
                class="event-title break-words"
                :class="[
                  titleTypeClass,
                  // One line only where the pill has one line's height. A
                  // narrow pill is not a short one: it wraps into whatever
                  // height it has, and the clamp is reckoned from what is
                  // left after the time line, so the range keeps its end
                  // either way.
                  // In the compact row the title gives up its characters
                  // before the time gives up any: the time does not shrink,
                  // and is capped at what the title's floor and the gap
                  // leave, so it goes only once the title is down to its
                  // floor. A shared shrink would not do: however small the
                  // time's share, a fraction of a pixel off a truncated
                  // range costs it a glyph to the ellipsis.
                  // The floor is one letter and an ellipsis — 24px holds a W
                  // and the dots at this size — so the row always says what
                  // the event is, if only by its initial, and never shows an
                  // ellipsis on its own, or the sliver of a letter that a
                  // title squeezed to nothing was.
                  // Tight, a line that runs out fades at the pill's edge
                  // rather than stopping at an ellipsis, which in a phone's
                  // column cost one of the four letters there was room for.
                  // Spanning the row, so the fade is at its edge and a title
                  // that ends short of it keeps every letter.
                  isCompact
                    ? isTight
                      ? `${TITLE_FLOOR_CLASS} flex-1 shrink-[100] overflow-hidden whitespace-nowrap event-fade`
                      : `${TITLE_FLOOR_CLASS} truncate`
                    : isTight && isAllDay
                      ? 'overflow-hidden whitespace-nowrap event-fade'
                      : lineClampClass,
                  { 'line-through': props.event.isDeclined },
                ]"
              >
                {{ props.event.title || '[No title]' }}
              </p>
              <!-- Under the title the range wraps into the lines the title
                   leaves — see `timeClampClass` — and beside it, in the
                   compact row, it is one line, and gone altogether where
                   the title's floor leaves it less than a digit and an
                   ellipsis — see `showTime`.
                   `truncate`, so a range with nowhere left to go ends in an
                   ellipsis rather than at the pill's edge: a glyph sliced
                   down the middle reads as a bug where "10:15 am – 12:30 p…"
                   reads as a range that did not fit. One size, whatever the
                   pill's width: a cascaded or sidebar-squeezed pill is the
                   same event at the same distance from the reader, and its
                   type does not get smaller for being in a narrower column —
                   only the tight tier, which the view hands in, sets type
                   down, and it drops the time altogether. In the compact
                   row this fires only after the title is down to
                   its initial — see the title's shrink — since a pill too
                   narrow for both has to cut one, and a range with its end
                   gone still says when the event starts. -->
              <p
                ref="eventTimeRef"
                v-if="!isAllDay && !isTight && showTime"
                class="event-subtitle text-xs"
                :class="
                  isCompact
                    ? `${TIME_FLOOR_CLASS} ${TIME_CAP_CLASS} shrink-0 truncate`
                    : timeClampClass
                "
              >
                <bdi>{{ timeLabel }}</bdi>
              </p>
            </div>
          </div>
        </div>
        <div
          v-if="
            config.isEditMode && !isAllDay && props.event.segIsEnd !== false
          "
          class="absolute -bottom-1 h-3 w-full cursor-ns-resize"
          @mousedown="handleResizeMouseDown"
        />
      </div>
    </div>
    <template #event-popover-content="slotProps">
      <slot name="event-popover-content" v-bind="slotProps" />
    </template>
  </CalendarEventPopover>

  <NewEventModal v-model="showEventModal" :event="updatedEvent" />
</template>

<script setup lang="ts">
import './style.css'

import {
  ref,
  inject,
  computed,
  reactive,
  nextTick,
  type CSSProperties,
} from 'vue'
import { useElementSize } from '@vueuse/core'
import CalendarEventPopover from './CalendarEventPopover.vue'
import NewEventModal from './NewEventModal.vue'
import type { PopoverSide } from '#components/Popover/types.ts'
import { documentDir } from '#utils/document.ts'
import { useEventBase } from './useEventBase'
import {
  calculateMinutes,
  convertMinutesToHours,
  calculateDiff,
  formattedDuration,
  paintedEventHeight,
  EVENT_HEIGHT_THRESHOLD,
} from './calendarUtils'
import {
  COLUMN_RULE,
  PILL_INSET,
  PILL_MARGIN,
  weekLaneGap,
  weekLaneHeight,
  weekLanePitch,
  isAllDayLike,
  shiftEventDays,
  shiftEventMinutes,
} from './eventSpan'
import { weekColumn } from './monthStrip'
import {
  ACTIVE_VIEW_KEY,
  type CalendarEvent,
  type CalendarRowBar,
} from './types'

const props = defineProps<{
  /**
   * The event, or one day's piece of it: an overnight event arrives once per
   * day with `segFromTime`/`segToTime` clipped to that day.
   */
  event: CalendarEvent
  date: Date
  /**
   * Places the card as a bar across a row of day columns (the Week view's
   * all-day row). Without it an all-day card sits in normal flow.
   */
  bar?: CalendarRowBar
  /**
   * Drawn in a week whose columns are narrow, which is what a pill spanning
   * several of them cannot tell from its own width: a three-day bar is wide and
   * still belongs to a week where nothing else is.
   */
  narrow?: boolean
  /**
   * How far inside its column the pill's own edge lands, in pixels. The view
   * decides it — a phone's day and a narrow week sit on the 2px the month cells
   * use, where a roomy column keeps the 3 the pill's margin adds to the inset —
   * and the view lays out anything standing beside the pills from the same
   * number, so a "+n more" button lands on their line.
   */
  inset?: number
}>()

const isPopoverOpen = ref(false)

const {
  activeEvent,
  isHovered,
  handleEventMouseEnter,
  handleEventMouseLeave,
  config,
  calendarActions,
  calendarEvent,
  updatedEvent,
  eventIcons,
  showEventModal,
  eventBgStyle,
  preventClick,
  handleEventClick,
  handleEventEdit,
  handleEventDelete,
  registerDeleteShortcut,
  unregisterDeleteShortcut,
} = useEventBase(props)

const activeView = inject(ACTIVE_VIEW_KEY)!

if (!activeView) {
  throw new Error('CalendarWeekDayEvent must be rendered inside Calendar.')
}

const minuteHeight = config.hourHeight / 60
const height15Min = minuteHeight * 15

// Week view puts the card beside the event; the other views centre it below.
// `align` is always 'center' — the old `placement="center"` was never a valid
// side and reached reka as one.
const popoverSide = computed<PopoverSide>(() =>
  activeView.value === 'Week' ? 'inline-start' : 'bottom',
)
const eventIcon = computed(() =>
  props.event.type ? eventIcons[props.event.type] : null,
)

// ── Refs ─────────────────────────────────────────────────────────────────

const eventRef = ref<HTMLElement | null>(null)
const contentRef = ref<HTMLElement | null>(null)
const eventTitleRef = ref<HTMLElement | null>(null)
const eventTimeRef = ref<HTMLElement | null>(null)

// ── Drag state ────────────────────────────────────────────────────────────

const isResizing = ref(false)
const isRepositioning = ref(false)
const isEventUpdated = ref(false)
const isRtl = computed(() => documentDir() === 'rtl')
// Pixel offset of the card while dragged, and the move it stands for: whole
// days sideways, minutes up or down. Both ends of the event follow together.
const state = reactive({ xAxis: 0, yAxis: 0, dayShift: 0, minuteShift: 0 })

const isAllDay = computed(() => isAllDayLike(props.event))

/** Times that place this card: the day's clipped piece when there is one. */
const placedFromTime = () =>
  String(
    calendarEvent.value.segFromTime || calendarEvent.value.fromTime || '00:00',
  )
const placedToTime = () =>
  String(calendarEvent.value.segToTime || calendarEvent.value.toTime || '00:00')

// ── Position styles ───────────────────────────────────────────────────────

/**
 * Where the pill's own edge lands inside its column, and what the positioning
 * wrapper gives up so that it does — on both sides.
 *
 * The pill is the wrapper's width with `mx-px` besides, and `shrink-0`, so it
 * hangs a pixel past the wrapper's end edge. The wrapper therefore starts a
 * pixel inside the inset and gives the whole of it up twice over: the pill's
 * own edges then land on the inset, at start and end.
 *
 * The view's number, or the standard gap. A bar laid against the column boundary
 * asks for the rule's own pixel back on its end, so that the white either side
 * of a divider is the same width — see `COLUMN_RULE`.
 */
const pillInset = computed(() => props.inset ?? PILL_INSET)
const wrapperInset = computed(() => pillInset.value - PILL_MARGIN)

/**
 * The ring's width, and the pill's corner radius it runs concentric with.
 *
 * A whole pixel: the pill's edges fall on fractions of the column, and the
 * ring's edges are set off them by this, so they land on the same fraction and
 * round the same way — every side of the ring as wide as every other. At 2.5
 * the two were half a pixel out of phase, and the ring came out 3px on the
 * left and 2 on the right.
 */
const CUT = 2
const PILL_RADIUS = 8

/**
 * Where a timed pill sits in its column, from its start, its length and its
 * overlap column — the one reckoning for this pill and for the cuts it draws
 * against the pills beneath it, so the two cannot come apart.
 *
 * The last piece of the day is held to the day: an event ending at midnight
 * is padded up to the minimum height like any short one, and since the pill
 * hangs from its start time that padding hangs past the last hour rule, where
 * the grid scrolls to reach it and the box below the week ends in a strip of
 * nothing. Padded up against the bottom rather than down past it.
 *
 * Across, the pill's own edges: its wrapper starts a pixel inside the inset and
 * the pill's margin puts its edge on it. The pill at the back ends on 93% of
 * the column, and each pill laid over another starts a fifth of the column
 * further in and ends two ring-widths sooner — so its ring lies wholly on the
 * pill beneath, with a ring's width of that pill's fill still showing past it.
 * Ending on the same line, the ring's outer arc could not reach the corner it
 * turned, and the other pill's fill showed in the wedge between the two, cut
 * off square by its own edge; no shape of corner mends a shared edge.
 *
 * Down the column the same, for the same reason: a pill laid over another that
 * starts on the same line, or ends on it, is set in from that edge by a ring's
 * width, so the ring lies on the pill beneath there too — a pill that shares
 * its top with the one under it had a cut down both sides and along the
 * bottom, and none along the top, where the ring lay on the grid and was cut
 * off. Only where the edges meet: a pill that starts above the one beneath, or
 * ends below it, has nothing under its ring there and needs no cut. The pills
 * beneath are taken as they are drawn, set in from their own, so a third pill
 * on the same line steps down from the second as the second did from the
 * first.
 *
 * Only a pill with a fill is stepped in from. The ring is there to leave a
 * rim of that fill showing past the pill on top; a pill drawn as an outline
 * alone — not answered, declined, a draft — has no fill to show, and stepping
 * in from it drew its outline a ring's width round the outline of the pill on
 * top, two frames one inside the other. Over such a pill the one on top keeps
 * to its lines instead, and the two share one.
 *
 * An end edge rather than a width, so that the pills resolve the same `7%`
 * against the same column: as `start + width`, 20% + 73% and 3px + 93% came out
 * a sixty-fourth of a pixel apart, a device pixel on a good screen.
 */
interface TimedBox {
  top: number
  bottom: number
  height: number
  hallNumber: number
  steps: number
  start: (extra?: number) => string
  end: (extra?: number) => string
}

const timedBox = (
  startMinutes: number,
  minutes: number,
  hall?: number,
  over: CalendarEvent[] = [],
): TimedBox => {
  // Whole pixels, so the pill and the ring drawn round it snap to the same
  // line: a quarter past the hour is 12.5px down a 50px hour, and a pill on a
  // half pixel rounds one way while a ring set 2px off it rounds the other,
  // and the ring came out 2px on one side and 3 on the next.
  const height = Math.round(paintedEventHeight(minutes, minuteHeight))
  let top = Math.round(
    Math.min(startMinutes * minuteHeight, 24 * config.hourHeight - height),
  )
  let bottom = top + height
  // Set in from every pill beneath whose edge this one's ring would fall off.
  // Each step can put the edge on another pill's line, so it goes round until
  // none does.
  const beneath = over.map((other) =>
    timedBox(
      other.startTime || 0,
      (other.endTime || 0) - (other.startTime || 0),
      other.hallNumber,
      other.over || [],
    ),
  )
  const filledBeneath = beneath.filter((_, i) => isFilled(over[i]))
  for (let moved = true; moved; ) {
    moved = false
    for (const other of filledBeneath) {
      if (other.top <= top && top < other.top + CUT) {
        top = other.top + CUT
        moved = true
      }
      if (other.bottom - CUT < bottom && bottom <= other.bottom) {
        bottom = other.bottom - CUT
        moved = true
      }
    }
  }
  const hallNumber = hall || 0
  // How many filled pills this one steps in from at its end, counting down
  // through the pills beneath; the hall alone where nothing says what is under.
  const steps = over.length
    ? Math.max(...beneath.map((b, i) => b.steps + (isFilled(over[i]) ? 1 : 0)))
    : hallNumber
  return {
    top,
    bottom,
    height: bottom - top,
    hallNumber,
    steps,
    start: (extra = 0) =>
      `calc(${hallNumber * 20}% + ${pillInset.value + extra}px)`,
    end: (extra = 0) => `calc(7% + ${steps * 2 * CUT - extra}px)`,
  }
}

/** Whether a pill is drawn with a fill, which is what a pill over it leaves a rim of. */
const isFilled = (event: CalendarEvent) =>
  !event.isDraft && !event.isDeclined && !event.isUnanswered

/** This pill's own box, on the pills it is over. */
const ownBox = () =>
  timedBox(
    calculateMinutes(placedFromTime()),
    calculateDiff(placedFromTime(), placedToTime()),
    calendarEvent.value.hallNumber,
    (calendarEvent.value.over || []) as CalendarEvent[],
  )

/**
 * One cut per event this pill lies on — see the template. Nothing while the
 * pill is being dragged or resized: it is out of the layout's hands then, and
 * its cuts would be drawn against where it was.
 */
const cuts = computed(() => {
  if (isAllDay.value || isResizing.value || isRepositioning.value) return []
  const over = (calendarEvent.value.over || []) as CalendarEvent[]
  if (!over.length) return []
  const own = ownBox()
  // The pill's own box, a ring's width larger on every side, its corners
  // concentric with the pill's: a ring of one width all the way round. It is
  // never on an edge of the pill beneath — see `timedBox` — so it is whole
  // wherever it shows.
  const ring: CSSProperties = {
    top: `${own.top - CUT}px`,
    insetInlineStart: own.start(-CUT),
    insetInlineEnd: own.end(CUT),
    height: `${own.height + 2 * CUT}px`,
    borderRadius: `${PILL_RADIUS + CUT}px`,
  }
  return over.map((other) => {
    const box = timedBox(
      other.startTime || 0,
      (other.endTime || 0) - (other.startTime || 0),
      other.hallNumber,
      other.over || [],
    )
    // `inset()` clips this element — the whole column — to the other pill's
    // box: its top and bottom in pixels from the column's edges, its start and
    // end the pill's own, and its corners the pill's own. `inset()` is
    // physical, so RTL puts the start on the right.
    const [right, left] = isRtl.value
      ? [box.start(), box.end()]
      : [box.end(), box.start()]
    const clip = `inset(${box.top}px ${right} calc(100% - ${box.top + box.height}px) ${left} round ${PILL_RADIUS}px)`
    return { id: `${other.id}-${other.hallNumber}-${other.idx}`, clip, ring }
  })
})

const containerStyle = computed<CSSProperties>(() => {
  if (props.bar) {
    const span = props.bar.endCol - props.bar.startCol + 1
    return {
      position: 'absolute',
      insetInlineStart: `calc(${(props.bar.startCol / DAY_COLUMNS) * 100}% + ${wrapperInset.value}px)`,
      width: `calc(${(span / DAY_COLUMNS) * 100}% - ${pillInset.value * 2 + COLUMN_RULE}px)`,
      top: `${weekLaneGap(props.narrow) + props.bar.lane * weekLanePitch(props.narrow)}px`,
      height: `${weekLaneHeight(props.narrow)}px`,
      transform: `translate(${state.xAxis}px, 0)`,
      zIndex: isRepositioning.value ? 100 : 1,
      transition: isRepositioning.value ? 'none' : 'all 0.1s ease',
    }
  }

  if (isAllDay.value) {
    return {
      transform: `translate(${state.xAxis}px, ${state.yAxis}px)`,
      zIndex: isRepositioning.value ? 100 : (props.event.idx || 0) + 1,
    }
  }

  const own = ownBox()
  const { top, height, hallNumber } = own

  // Inset by the same measure an all-day bar is, so the two read off one start
  // edge: the all-day pill above and the events under it are the same day's,
  // and a reader sees where the day starts once. The inset comes off the width
  // so only the start edge moves; the end is where the column's own air
  // begins, at 93%, which is where the cascade of overlapping pills is read
  // from — each pill laid over another starts a fifth of the column further
  // in. It holds through a drag as well — a pill that shifts on being picked
  // up reads as a nudge the reader did not make.
  // The wrapper's edges are the pill's less its margin either side — see
  // `timedBox`. Dragged, it runs the column's width.
  const dragging = isResizing.value || isRepositioning.value
  const start = dragging
    ? `${wrapperInset.value}px`
    : `calc(${hallNumber * 20}% + ${wrapperInset.value}px)`
  const end = dragging ? `${PILL_MARGIN}px` : own.end(-PILL_MARGIN)

  return {
    position: 'absolute',
    top: `${top}px`,
    insetInlineStart: start,
    insetInlineEnd: end,
    height: `${height}px`,
    zIndex: isResizing.value || isRepositioning.value ? 100 : 0,
    transform: `translate(${state.xAxis}px, ${state.yAxis}px)`,
    transition:
      isResizing.value || isRepositioning.value ? 'none' : 'all 0.1s ease',
  }
})

const innerStyle = computed(() => ({
  ...eventBgStyle.value,
  height: '100%',
  width: '100%',
  cursor: isRepositioning.value ? 'grabbing' : undefined,
}))

// ── Line clamp ────────────────────────────────────────────────────────────

/**
 * Whether the event's slot is too short for a title line and a time line:
 * below the threshold the pill is held at its minimum height, which fits
 * one line, so the two go side by side.
 */
/**
 * What a pill keeps between its edge and its text.
 *
 * 6px across, as the design has it, on timed and all-day pills alike, so the
 * all-day row's titles line up with the hours' under them. 4 on a tight pill:
 * a phone's column is 39px, and 6 either side of it was a third of it spent on
 * air.
 *
 * 4px above and below where the pill's height is its own: a 20px line in the
 * 28px lane the day's all-day pills and the week's bars are laid in. Two in a
 * narrow week, whose lane is 20 and whose title is set at 16.
 */
const padClass = computed(() =>
  isAllDay.value
    ? isTight.value
      ? 'px-1 py-0.5'
      : 'px-1.5 py-1'
    : isTight.value
      ? 'px-1 py-1'
      : 'px-1.5 py-1',
)

/**
 * Drawn where there is no room for everything a pill can say: a week at phone
 * width, where seven columns share some 330px and a pill is about 40 of them.
 * What goes is the time, not the title — a pill's place on the grid already
 * says when it is, to the quarter hour, and its title is the one thing only it
 * can say. The padding comes down with it, and the title a size.
 *
 * The view's answer, handed in, rather than the pill's own width. A pill
 * measures 40px for either of two reasons — a column that narrow, or a title
 * that short, since the day's all-day lane sizes its pills to their text — and
 * only the first is a reason to say less. Read from the width, "Holiday" and
 * "Conference" sat in one row of one day at two sizes.
 */
const isTight = computed(() => !!props.narrow)

/**
 * A size down where the pill is tight, with the line height
 * that goes with it: 20px of leading under the 11px face
 * wasted one of the two or three lines such a pill has.
 *
 * A title with room to wrap sets its lines snug, ~18px on
 * the 13px face: at the 20 a one-line pill keeps, its lines
 * sat further from each other than the last of them sat
 * from the time, and the pair read as two things. Snug
 * puts the two distances within a pixel. The one-line
 * pills — compact, all-day — keep 20, which is what their
 * lanes are built round.
 */
const titleTypeClass = computed(() =>
  isTight.value
    ? 'text-2xs-medium leading-4'
    : isCompact.value || isAllDay.value
      ? 'text-sm-medium leading-5'
      : 'text-sm-medium leading-snug',
)

// The tight tier drops the time line altogether, so it never reaches here.
const timeLabel = computed(() =>
  formattedDuration(
    updatedEvent.fromTime || '',
    updatedEvent.toTime || '',
    config.timeFormat,
  ),
)

const isCompact = computed(() => {
  if (isAllDay.value) return false
  return (
    calculateDiff(placedFromTime(), placedToTime()) * minuteHeight <
    EVENT_HEIGHT_THRESHOLD
  )
})

const clampMap: Record<number, string> = {
  1: 'line-clamp-1',
  2: 'line-clamp-2',
  3: 'line-clamp-3',
  4: 'line-clamp-4',
  5: 'line-clamp-5',
  6: 'line-clamp-6',
}
const clampClass = (lines: number) =>
  clampMap[Math.min(Math.max(1, Math.floor(lines)), 6)]

const lineHeightOf = (el: HTMLElement) =>
  parseFloat(getComputedStyle(el).lineHeight)

/**
 * The pill's content box, watched: the counts and floors below read the DOM,
 * which nothing reactive tracks, and its width is what changes underneath
 * them — the sidebar opening, a cascade forming — so they are reckoned again
 * when it does. The box is the room the row has, not the room its text takes
 * — see the template — so what is drawn in it cannot change the measure that
 * decides what is drawn in it.
 */
const { width: contentWidth } = useElementSize(contentRef)

/**
 * What the icon and the gap after it take off the row, when there is one: 16
 * and the row's `gap-1`.
 */
const iconWidth = computed(() =>
  config.showIcon && eventIcon.value && !isTight.value ? 16 + 4 : 0,
)

/**
 * How many lines the pill's height affords, less its padding and the gap
 * between title and time, laid out in some mix of the two faces.
 */
const contentHeight = () => (eventRef.value?.clientHeight ?? 0) - 8 - 2

/**
 * The lines the title may run to: what the pill's height holds once a single
 * line of the time is set aside. One line and not the time's rendered height,
 * since the time wraps too — into what the title leaves, and the title is
 * reckoned first, so the pair cannot chase each other round.
 */
const titleLines = computed(() => {
  if (isAllDay.value) return 1
  // Read so the count follows the column's width.
  void contentWidth.value
  if (!eventRef.value || !eventTitleRef.value) return
  if (!props.event.fromTime && !props.event.toTime) return

  // A tight pill draws no time, so the whole of it is the title's to fill.
  const timeLine = eventTimeRef.value ? lineHeightOf(eventTimeRef.value) : 0
  return Math.max(
    1,
    Math.floor(
      (contentHeight() - timeLine) / lineHeightOf(eventTitleRef.value),
    ),
  )
})

const lineClampClass = computed(() =>
  titleLines.value === undefined ? undefined : clampClass(titleLines.value),
)

/**
 * The lines the time may run to: what is left under the lines the title
 * actually takes — its natural count, or its clamp, whichever is fewer. A
 * range that fits on one line takes one; one that does not wraps at its dash
 * as far as the height goes, "2:30 –" over "5:30 pm", and ends in an ellipsis
 * only where there is no line left to wrap onto.
 */
const timeClampClass = computed(() => {
  void contentWidth.value
  if (
    titleLines.value === undefined ||
    !eventTitleRef.value ||
    !eventTimeRef.value
  )
    return 'line-clamp-1'
  const titleLine = lineHeightOf(eventTitleRef.value)
  const natural = Math.round(eventTitleRef.value.scrollHeight / titleLine)
  const taken = Math.min(natural, titleLines.value) * titleLine
  return clampClass(
    (contentHeight() - taken) / lineHeightOf(eventTimeRef.value),
  )
})

// ── Compact row ───────────────────────────────────────────────────────────

/**
 * The least each of the compact row's two texts is drawn at: a letter and an
 * ellipsis. 24px holds a W and the dots on the title's 13px face, 20 on the
 * 11px face the tight tier sets it at; 16 holds a digit and the dots on the
 * time's 12px. The class is what the flex layout shrinks each down to and no
 * further; the number is what says whether there is room to draw it at all,
 * since the row's overflow-hidden would otherwise clip what does not fit to
 * the sliver of a glyph.
 *
 * The title's follows its face: a cascaded pill in a phone's week has some
 * 22px to draw in, which holds "S…" at 12px and was refused at the 13px
 * face's 24, so every such pill came up empty.
 */
const TITLE_FLOOR = computed(() => (isTight.value ? 20 : 24))
const TITLE_FLOOR_CLASS = computed(() =>
  isTight.value ? 'min-w-5' : 'min-w-6',
)
const TIME_FLOOR = 16
const TIME_FLOOR_CLASS = 'min-w-4'
/**
 * The most the compact row's time may take: the row less the title's floor
 * and the gap, so the title always keeps its initial beside it.
 */
const TIME_CAP_CLASS = 'max-w-[calc(100%-theme(spacing.6)-theme(spacing[1.5]))]'
/** `gap-1.5` between the two. */
const COMPACT_GAP = 6

/**
 * Whether the compact row is wide enough for the title's floor. Anything
 * narrower draws nothing: a pill too narrow for one letter of its title has
 * nothing to say but its place on the grid, and it says that by being there.
 */
const showTitle = computed(() => {
  if (!isCompact.value) return true
  if (!contentWidth.value) return true
  return contentWidth.value - iconWidth.value >= TITLE_FLOOR.value
})

/**
 * Whether the compact row has room for the time's floor beside the title.
 * The title shrinks first and to its floor, so the room is what lies past the
 * gap and past the narrower of the title's own width and that floor. The
 * title has the first claim, so no title means no time either.
 */
const showTime = computed(() => {
  if (!isCompact.value) return true
  if (!contentWidth.value || !showTitle.value) return showTitle.value
  const title = Math.min(
    eventTitleRef.value?.scrollWidth ?? TITLE_FLOOR.value,
    TITLE_FLOOR.value,
  )
  return (
    contentWidth.value - iconWidth.value - COMPACT_GAP - title >= TIME_FLOOR
  )
})

// ── Resize ────────────────────────────────────────────────────────────────

// Measured from where this piece starts on its day: for the tail of an
// overnight event that is midnight, not the event's own start.
function newEventEndTime(newHeight: string) {
  let newEndTime =
    parseFloat(newHeight) / minuteHeight + calculateMinutes(placedFromTime())
  newEndTime = Math.floor(newEndTime)
  if (newEndTime > 1440) newEndTime = 1440
  return convertMinutesToHours(newEndTime)
}

function handleResizeMouseDown() {
  if (!eventRef.value) return
  isResizing.value = true
  isRepositioning.value = false

  const oldTime = calendarEvent.value.toTime
  window.addEventListener('mousemove', resize)
  window.addEventListener('mouseup', stopResize, { once: true })

  function resize(e: MouseEvent) {
    preventClick.value = true
    if (!eventRef.value) return
    const diffX = e.clientY - eventRef.value.getBoundingClientRect().top
    eventRef.value.style.height =
      Math.round(diffX / height15Min) * height15Min + 'px'
    eventRef.value.style.width = '100%'
    const toTime = newEventEndTime(eventRef.value.style.height)
    updatedEvent.toTime = toTime
    calendarEvent.value.toTime = toTime
    if (calendarEvent.value.segToTime) calendarEvent.value.segToTime = toTime
  }

  function stopResize() {
    isResizing.value = false
    if (oldTime !== calendarEvent.value.toTime) {
      calendarActions.updateEventState(calendarEvent.value)
    }
    window.removeEventListener('mousemove', resize)
  }
}

// ── Reposition ────────────────────────────────────────────────────────────

function handleRepositionMouseDown(
  e: MouseEvent,
  isPopoverOpen: boolean,
  closePopover: () => void,
) {
  if (!config.isEditMode) return

  e.preventDefault()
  const prevY = e.clientY
  if (!eventRef.value) return
  const rect = eventRef.value.getBoundingClientRect()

  if (isResizing.value) return

  window.addEventListener('mousemove', mousemove)
  window.addEventListener('mouseup', mouseup)

  function mousemove(e: MouseEvent) {
    if (isPopoverOpen) closePopover()
    isRepositioning.value = true
    preventClick.value = true
    if (!eventRef.value) return

    if (activeView.value === 'Week') handleHorizontalMovement(e.clientX, rect)
    if (!isAllDay.value) handleVerticalMovement(e.clientY, prevY, rect)

    // The subtitle previews where the event would land.
    const preview = shiftEventMinutes(
      { ...calendarEvent.value },
      state.minuteShift,
    )
    updatedEvent.fromTime = preview.fromTime
    updatedEvent.toTime = preview.toTime

    isEventUpdated.value = state.dayShift !== 0 || state.minuteShift !== 0
  }

  async function mouseup(e: MouseEvent) {
    e.preventDefault()
    window.removeEventListener('mousemove', mousemove)
    window.removeEventListener('mouseup', mouseup)
    if (!eventRef.value) {
      isRepositioning.value = false
      return
    }

    if (isEventUpdated.value) {
      if (state.minuteShift) {
        shiftEventMinutes(calendarEvent.value, state.minuteShift)
      }
      if (state.dayShift) shiftEventDays(calendarEvent.value, state.dayShift)
      calendarActions.updateEventState(calendarEvent.value)
      isEventUpdated.value = false
    }
    state.xAxis = 0
    state.yAxis = 0
    state.dayShift = 0
    state.minuteShift = 0
    if (!isRepositioning.value) return

    // The drop is drawn with the transition still off, and only then is it
    // turned back on. The card is already where the drop puts it — its offset
    // gives way to its new place — so there is nothing to animate. Animated,
    // the two ran together but not in step: the offset on the compositor, the
    // place on the main thread, and the card wobbled where it landed.
    await nextTick()
    eventRef.value?.getBoundingClientRect()
    isRepositioning.value = false
  }
}

/** Number of day columns the card can move across sideways. */
const DAY_COLUMNS = 7

/** Width of one day column: the enclosing row's share, or the card's own. */
function columnWidth(): number {
  const row = eventRef.value?.closest(
    '[data-day-columns]',
  ) as HTMLElement | null
  if (row) return row.clientWidth / DAY_COLUMNS
  return eventRef.value?.clientWidth || 1
}

// Sideways movement is in whole days and stays inside the week: the card's
// own column bounds how far back or forward it can go. A bar's column is the
// first day it shows in this row, so a stay that began last week can still
// move forward but not back past the row's edge. Columns run right to left on
// an RTL page, so the distance is read from the card's right edge there.
function handleHorizontalMovement(clientX: number, rect: DOMRect) {
  if (!eventRef.value) return
  const width = columnWidth()
  const fromStart = isRtl.value ? rect.right - clientX : clientX - rect.left
  let diff = Math.floor(fromStart / width)

  const column = props.bar
    ? props.bar.startCol
    : weekColumn(new Date(props.date), config.weekStart)
  diff = Math.max(-column, Math.min(diff, DAY_COLUMNS - 1 - column))

  state.xAxis = Math.ceil(diff * width) * (isRtl.value ? -1 : 1)
  state.dayShift = diff
}

function handleVerticalMovement(clientY: number, prevY: number, rect: DOMRect) {
  if (!eventRef.value) return
  let diffY = clientY - prevY

  const parentRect = eventRef.value
    .closest('[data-time-grid]')
    ?.getBoundingClientRect()
  if (!parentRect) return
  if (clientY < parentRect.top) diffY = parentRect.top - rect.top
  if (clientY > parentRect.bottom) diffY = parentRect.bottom - rect.bottom

  diffY = Math.round(diffY / height15Min) * height15Min
  state.yAxis = diffY
  state.minuteShift = Math.round(diffY / minuteHeight)
}
</script>
