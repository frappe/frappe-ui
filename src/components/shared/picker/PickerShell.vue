<template>
  <Popover
    ref="popoverRef"
    v-model:open="popoverOpen"
    trigger="manual"
    :auto-focus="false"
    :side="side"
    :align="align"
    :offset="offset"
    :reference="anchorEl"
  >
    <template #trigger>
      <div
        ref="triggerWrapperRef"
        v-bind="wrapperAttrs"
        @keydown.down.prevent="onArrowDown"
      >
        <slot name="trigger" v-bind="triggerSlotProps">
          <TextInput
            ref="textInputRef"
            v-model="inputValue"
            type="text"
            :id="id"
            :label="label"
            :description="description"
            :error="error"
            :required="required"
            :size="size"
            :variant="variant"
            :placeholder="placeholder"
            :disabled="disabled"
            :readonly="readonly || sheet"
            role="combobox"
            aria-haspopup="dialog"
            :aria-expanded="open"
            :aria-controls="panelId"
            @focus="onFocus"
            @click="onClick"
            @blur="onBlur"
            @keydown.enter.prevent="onEnter"
            v-bind="ariaAttrs"
          >
            <template v-if="$slots.prefix" #prefix>
              <slot name="prefix" v-bind="triggerSlotProps" />
            </template>
            <template #suffix>
              <slot name="suffix" v-bind="triggerSlotProps">
                <span
                  data-slot="chevron"
                  class="lucide-chevron-down h-4 w-4 cursor-pointer"
                  @mousedown.prevent="setOpen(!open)"
                />
              </slot>
            </template>
          </TextInput>
        </slot>
      </div>
    </template>

    <slot v-if="!sheet" v-bind="triggerSlotProps" />
  </Popover>
  <BottomSheet v-if="sheet" v-model:open="open" :title="label || placeholder">
    <slot v-bind="triggerSlotProps" />
  </BottomSheet>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch, useAttrs } from 'vue'
import Popover from '../../Popover/Popover.vue'
import BottomSheet from '../../BottomSheet/BottomSheet.vue'
import { TextInput } from '../../TextInput'
import { useReactiveSlots } from '../../../composables/useReactiveSlots'
import type { PopoverExposed } from '../../Popover/types'
import type {
  PickerShellExposed,
  PickerShellProps,
  PickerShellSlots,
  PickerShellTriggerSlotProps,
} from './types'

const props = withDefaults(defineProps<PickerShellProps>(), {
  openOnFocus: false,
  openOnClick: true,
  required: false,
  disabled: false,
  readonly: false,
  displayLabel: '',
  sheet: false,
})

const attrs = useAttrs()

const wrapperAttrs = computed(() => {
  const { 'aria-label': _, 'aria-labelledby': __, ...rest } = attrs
  return rest
})

const ariaAttrs = computed(() => ({
  'aria-label': attrs['aria-label'],
  'aria-labelledby': attrs['aria-labelledby'],
}))

const emit = defineEmits<{
  (e: 'focus'): void
  (e: 'click', event: MouseEvent): void
  (e: 'blur'): void
  (e: 'enter'): void
  (e: 'open'): void
  (e: 'close'): void
  /** Signal that the parent should move keyboard focus into the popover
   *  content (e.g. into a calendar grid). Fired:
   *  - When the user presses ↓ on the trigger.
   *  - When a gesture opens the popover and the trigger is a custom one (no
   *    `TextInput` to type into, so focus should jump straight into the
   *    content).
   *  The default trigger keeps focus on the `TextInput` for typing. A shell
   *  that is already open on its first render never fires this: nobody asked
   *  for focus to move. */
  (e: 'requestFocus'): void
}>()

defineSlots<PickerShellSlots>()
const slots = useReactiveSlots<PickerShellSlots>()

defineOptions({ inheritAttrs: false })

const open = defineModel<boolean>('open', { default: false })
const inputValue = defineModel<string>('inputValue', { default: '' })
const typing = defineModel<boolean>('typing', { default: false })

const textInputRef = ref<InstanceType<typeof TextInput> | null>(null)
const triggerWrapperRef = ref<HTMLElement | null>(null)
const popoverRef = ref<PopoverExposed | null>(null)

// `aria-controls` on the combobox has to name the panel. reka already puts an
// id on the `role="dialog"` element it renders, so read that one instead of
// wrapping the caller's content in a node of our own.
const panelId = ref<string>()

// Anchor to the `<input>` itself. Anchoring to the whole labelled field would
// put the panel below the description.
const anchorEl = computed(() => {
  if (slots.trigger) return undefined
  return textInputRef.value?.inputElement ?? undefined
})

// In sheet mode the popover never opens; the sheet takes `open` instead.
const popoverOpen = computed({
  get: () => open.value && !props.sheet,
  set: (value: boolean) => (open.value = value),
})

function setOpen(value: boolean) {
  if (props.disabled && value) return
  open.value = value
}

function close() {
  setOpen(false)
}

// A sheet input is read-only, so there is no typing. Focus returns to the
// input when the sheet closes; opening on that focus would reopen the sheet.
function onFocus() {
  if (!props.sheet) typing.value = true
  if (props.openOnFocus && !props.sheet && !open.value) open.value = true
  emit('focus')
}

function onClick(e: MouseEvent) {
  if (!props.sheet) typing.value = true
  if (props.openOnClick && !open.value) open.value = true
  emit('click', e)
}

// Focus moving into the portalled panel fires blur on the input. The panel
// belongs to the input, so that is not a blur.
function onBlur(e: FocusEvent) {
  const next = e.relatedTarget as Node | null
  if (next && popoverRef.value?.contentEl?.contains(next)) return
  emit('blur')
  typing.value = false
}

function onEnter() {
  emit('enter')
  typing.value = false
}

function onArrowDown() {
  if (!open.value) open.value = true
  emit('requestFocus')
}

const triggerSlotProps = computed<PickerShellTriggerSlotProps>(() => ({
  open: open.value,
  disabled: Boolean(props.disabled),
  setOpen,
  close,
  displayLabel: props.displayLabel,
  inputValue: inputValue.value,
}))

const hasCustomTrigger = computed(() => !!slots.trigger)

// `moveFocus` is false on the mount path. Every other route into `onOpened`
// follows a gesture, and a panel the user just opened should take focus; a
// panel that is simply part of the first render follows no gesture, so moving
// focus would take it from wherever the page put it.
function onOpened(moveFocus = true) {
  emit('open')
  nextTick(() => {
    panelId.value = popoverRef.value?.contentEl?.id || undefined
  })
  // Custom triggers (e.g. a button) have no typing context — once the
  // popover is open the user wants to interact with the content. Signal
  // the parent to move focus there. The default `TextInput` trigger
  // keeps its focus so the user can type, and only the explicit ↓
  // handler emits `requestFocus`.
  // A sheet takes focus itself, on its container, and the panel id stays
  // unset: `aria-controls` names popover content only.
  if (moveFocus && hasCustomTrigger.value && !props.sheet) emit('requestFocus')
}

watch(open, (val, prev) => {
  if (val === prev) return
  if (val) {
    onOpened()
  } else {
    // Restore focus to the trigger input if the popover content had focus
    // (Esc, date selection in auto-close mode). Click-outside leaves focus
    // on the clicked element, so we skip in that case.
    const hadFocusInside = popoverRef.value?.contentEl?.contains(
      document.activeElement,
    )
    emit('close')
    panelId.value = undefined
    if (hadFocusInside) {
      nextTick(() => textInputRef.value?.focus())
    }
  }
})

// A shell mounted with `open` already true never crosses the watch above, so
// the open-time work — the panel id behind `aria-controls`, the parent's draft
// initialization — runs here instead. No `update:open`: the parent is the one
// that asked for an open panel. Focus stays put: the default trigger does not
// take focus at mount either, because `:auto-focus="false"` cancels reka's
// mount autofocus, and a page has no way to know the panel was coming.
onMounted(() => {
  if (open.value) onOpened(false)
})

defineExpose<PickerShellExposed>({
  open: () => setOpen(true),
  close,
  // With a custom `#trigger` there is no `TextInput` to focus, so focus falls
  // back to the first tabbable node the caller rendered.
  focus: (options?: FocusOptions) => {
    if (textInputRef.value) {
      textInputRef.value.focus(options)
      return
    }
    triggerWrapperRef.value
      ?.querySelector<HTMLElement>(
        'input, button, select, textarea, [tabindex]:not([tabindex="-1"])',
      )
      ?.focus(options)
  },
})
</script>
