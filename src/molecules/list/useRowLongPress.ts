import { computed, ref, type Ref } from 'vue'
import { unrefElement, useEventListener } from '@vueuse/core'
import { useLongPress } from '../../composables/useLongPress'
import type { ListContext } from './list-context'

// A hold that starts on one of these inside the row belongs to the control,
// not the row.
const CONTROL = [
  'a[href]',
  'button',
  'input',
  'select',
  'textarea',
  'label',
  '[contenteditable]:not([contenteditable="false"])',
  '[role="button"]',
  '[role="checkbox"]',
  '[role="switch"]',
  '[role="menuitem"]',
  '[role="link"]',
].join(',')

/**
 * `selectable="long-press"` on a touch screen: holding a row selects it, which
 * starts selecting. `pressed` is true while a touch is down on the row, until
 * the hold fires, the finger lifts or the touch turns into a scroll; the row
 * shows it as `data-pressed`, since `:active` is unreliable on iOS.
 *
 * Nothing is listened to unless the list is in long-press mode on a touch
 * screen and the row has a value.
 */
export function useRowLongPress(
  row: Ref<unknown>,
  value: () => string | undefined,
  context: ListContext | null,
) {
  const target = computed(() =>
    context?.longPress.value && value() !== undefined
      ? unrefElement(row as Ref<HTMLElement | null>)
      : null,
  )
  const onControl = ref(false)

  // Capture, so this runs before the long-press listener on the same row.
  useEventListener(
    target,
    'pointerdown',
    (event: PointerEvent) => {
      const element = target.value
      const control = (event.target as Element | null)?.closest?.(CONTROL)
      onControl.value =
        !!control && control !== element && !!element?.contains(control)
    },
    { capture: true, passive: true },
  )

  const { isPressing } = useLongPress(target, () => {
    const id = value()
    if (onControl.value || id === undefined || !context) return
    if (!context.isSelected(id)) context.toggleSelection(id)
  })

  return {
    pressed: computed(() => isPressing.value && !onControl.value),
  }
}
