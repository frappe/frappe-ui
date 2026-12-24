<template>
  <ContextMenuRoot v-model:open="openModel">
    <ContextMenuTrigger
      ref="triggerRef"
      as-child
      data-slot="trigger"
      @pointerdown.capture="rememberFocus"
    >
      <slot v-if="$slots.trigger" name="trigger" v-bind="triggerSlotProps" />
      <slot v-else v-bind="triggerSlotProps" />
    </ContextMenuTrigger>

    <ContextMenuPortal :to="portalTarget">
      <ContextMenuContent
        ref="contentRef"
        data-slot="content"
        data-motion="instant"
        :class="menuClasses.content"
        :style="{ '--menu-max-width': maxWidth }"
        @close-auto-focus="restoreFocus"
      >
        <Menu
          :groups="groups"
          :max-width="maxWidth"
          :close="close"
          :slot-fns="slots"
          :primitives="primitives"
          :portal-to="portalTo"
        />
      </ContextMenuContent>
    </ContextMenuPortal>
  </ContextMenuRoot>
</template>

<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRoot,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from 'reka-ui'
import Menu from '../Menu/Menu.vue'
import {
  menuClasses,
  normalizeMenuOptions,
  readMenuMaxWidth,
} from '../Menu/utils'
import type {
  ContextMenuProps,
  ContextMenuSlots,
  ContextMenuTriggerSlotProps,
} from './types'
import { usePortalTarget } from '../../composables/usePortalTarget'
import { useReactiveSlots } from '../../composables/useReactiveSlots'

defineOptions({ inheritAttrs: false })

const openModel = defineModel<boolean>('open', { default: false })

const props = withDefaults(defineProps<ContextMenuProps>(), {
  options: () => [],
})

defineSlots<ContextMenuSlots>()

const slots = useReactiveSlots<ContextMenuSlots>()

const portalTarget = usePortalTarget(() => props.portalTo)

const groups = computed(() => normalizeMenuOptions(props.options))
const triggerRef = ref<{ $el?: HTMLElement } | null>(null)
const contentRef = ref<{ $el?: HTMLElement } | null>(null)
// Read on each open, so the value follows the trigger's current styles.
const maxWidth = computed(() =>
  openModel.value ? readMenuMaxWidth(triggerRef.value?.$el) : undefined,
)
let setOpenRequest = 0

const primitives = {
  Item: ContextMenuItem,
  Label: ContextMenuLabel,
  Portal: ContextMenuPortal,
  Sub: ContextMenuSub,
  SubContent: ContextMenuSubContent,
  SubTrigger: ContextMenuSubTrigger,
}

function close() {
  setOpen(false)
}

function dismissContent() {
  const content = contentRef.value?.$el
  if (!content) return false
  content.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      code: 'Escape',
      bubbles: true,
      cancelable: true,
    }),
  )
  return true
}

function setOpen(value: boolean) {
  const request = ++setOpenRequest
  if (!value) {
    // ContextMenuRoot owns a private open ref. It emits model updates but does
    // not accept an open prop, so close it through the same Escape path as a
    // keyboard dismissal.
    if (dismissContent()) return
    // A same-tick open has no content yet. Reka opens after one tick and Vue
    // mounts the portal on the next, so dismiss it after both have settled.
    void nextTick()
      .then(() => nextTick())
      .then(() => {
        if (request !== setOpenRequest) return
        if (!dismissContent()) openModel.value = false
      })
    return
  }

  if (openModel.value) return

  // The context-menu primitive needs a pointer coordinate for its virtual
  // anchor. Open at the trigger's lower-left corner for explicit controls.
  const trigger = triggerRef.value?.$el
  if (trigger) {
    const bounds = trigger.getBoundingClientRect()
    trigger.dispatchEvent(
      new MouseEvent('contextmenu', {
        bubbles: true,
        cancelable: true,
        clientX: bounds.left,
        clientY: bounds.bottom,
      }),
    )
    return
  }

  openModel.value = true
}

// Reka returns focus to the element that had it when the menu opened. The press
// that opens the menu can move focus to `body` before that: always on plain
// content, and in Safari on buttons and links too. So keep the element that had
// focus before the press, and return to it when Reka has only `body`.
let focusedBeforePress: Element | null = null
let openedFromBody = false

function rememberFocus() {
  // During a second press, focus is still in the open menu.
  if (!openModel.value) focusedBeforePress = document.activeElement
}

function restoreFocus() {
  if (!openedFromBody) return
  // Like Reka, wait for the click that closed the menu to finish: its mousedown
  // moves focus too. Leave focus alone when an item has moved it by then.
  setTimeout(() => {
    if (document.activeElement !== document.body) return
    if (focusedBeforePress instanceof HTMLElement) {
      focusedBeforePress.focus({ preventScroll: true })
    }
  })
}

const triggerSlotProps = computed<ContextMenuTriggerSlotProps>(() => ({
  open: openModel.value,
  setOpen,
  close,
}))

// Standard context menu behaviour: lock scroll while open so an accidental
// trackpad flick doesn't destroy the interaction. `scroll` events aren't
// cancelable, so we intercept `wheel` + `touchmove` instead.
function preventScroll(e: Event) {
  if (e.target instanceof Element && e.target.closest('[role="menu"]')) return
  e.preventDefault()
}

let removeScrollLock: (() => void) | null = null

watch(
  openModel,
  (isOpen) => {
    removeScrollLock?.()
    removeScrollLock = null

    if (isOpen) {
      openedFromBody = document.activeElement === document.body

      // Lock scroll
      window.addEventListener('wheel', preventScroll, {
        passive: false,
        capture: true,
      })
      window.addEventListener('touchmove', preventScroll, {
        passive: false,
        capture: true,
      })
      // Re-enable scroll when the menu closes
      removeScrollLock = () => {
        window.removeEventListener('wheel', preventScroll, { capture: true })
        window.removeEventListener('touchmove', preventScroll, {
          capture: true,
        })
      }
    }
  },
  { immediate: true },
)

onUnmounted(() => {
  setOpenRequest++
  removeScrollLock?.()
})
</script>
