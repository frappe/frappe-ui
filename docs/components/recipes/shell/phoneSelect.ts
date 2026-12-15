import { computed, type MaybeRefOrGetter, type Ref, toValue, watch } from 'vue'
import { unrefElement } from '@vueuse/core'
import { useLongPress } from 'frappe-ui'
import { usePhone } from './phone'

// Selecting on a phone. Rows carry no checkbox until you press and hold one: that starts selecting
// with the row ticked. While selecting, checkboxes show, a tap toggles a row instead of opening
// it, and the header says how many are selected. Cancelling, or ticking off the last row, ends it.
// On a desktop nothing here changes: the checkboxes stay and a click opens.

/** Whether a list shows its checkbox column: always on desktop, only while selecting on a phone. */
export function useSelectable(selection: Ref<string[]>) {
  const phone = usePhone()
  const selecting = computed(() => phone.value && selection.value.length > 0)
  return {
    selecting,
    selectable: computed(() => !phone.value || selecting.value),
  }
}

/**
 * The tap and the press of one row's open target. `target` is the element that covers the row.
 * Returns the click handler: it opens the row, or toggles it while a phone is selecting.
 */
export function useRowPress(
  target: Parameters<typeof useLongPress>[0],
  selection: Ref<string[]>,
  value: MaybeRefOrGetter<string>,
  open: () => void,
) {
  const phone = usePhone()
  const { isPressing } = useLongPress(target, () => {
    const id = toValue(value)
    if (phone.value && !selection.value.includes(id))
      selection.value = [...selection.value, id]
  })
  // The press shows on the row from the touch going down until it fires, is released or turns
  // into a scroll. `:active` is unreliable on iOS, so the row carries `data-pressed` instead.
  watch(isPressing, (on) => {
    unrefElement(target)
      ?.closest('[data-slot="list-row"]')
      ?.toggleAttribute('data-pressed', on)
  })
  return () => {
    const id = toValue(value)
    if (phone.value && selection.value.length)
      selection.value = selection.value.includes(id)
        ? selection.value.filter((v) => v !== id)
        : [...selection.value, id]
    else open()
  }
}
