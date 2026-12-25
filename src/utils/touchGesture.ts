/**
 * Shared by the touch gestures a surface runs on its own (BottomSheet's drag,
 * PullToRefresh's pull), so both start and give way under the same rules.
 */

/** Movement (px) a gesture must cover before its direction is decided. */
export const GESTURE_SLOP = 6

/** Elements that own a touch themselves: text editing and native controls. */
const TEXT_ENTRY =
  'input, textarea, select, [contenteditable=""], [contenteditable="true"]'

/**
 * True when a gesture that starts on `from` belongs to what is under the
 * finger, not to the surface: a text field, a native control, an element
 * matching `selector`, or a live text selection the finger is extending.
 */
export function isGestureClaimed(
  from: EventTarget | null,
  selector?: string,
): boolean {
  const origin = from instanceof Element ? from : null
  const claimed = selector ? `${TEXT_ENTRY}, ${selector}` : TEXT_ENTRY
  if (origin?.closest(claimed)) return true
  const selection = window.getSelection?.()
  return !!selection && !selection.isCollapsed
}

/**
 * The nearest scrollable ancestor of `from`, searching up to and including
 * `root`. Returns null when nothing between the two can scroll.
 */
export function findScroller(from: Element | null, root: HTMLElement) {
  let el: Element | null = from
  while (el) {
    if (el instanceof HTMLElement && el.scrollHeight > el.clientHeight) {
      const overflowY = getComputedStyle(el).overflowY
      if (overflowY === 'auto' || overflowY === 'scroll') return el
    }
    if (el === root) break
    el = el.parentElement
  }
  return null
}
