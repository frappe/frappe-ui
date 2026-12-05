import { getCurrentInstance, nextTick, onBeforeUnmount, ref } from 'vue'

/**
 * Defers an overlay's popup machinery (reka root, trigger, portal) until its
 * trigger is first hovered or focused.
 *
 * Until then the overlay renders its trigger alone through reka's `Slot`,
 * with the data attributes reka's closed trigger carries, so the DOM is the
 * same and nothing shifts. On the first hover or focus the overlay mounts in
 * full and the event is sent again to the new trigger, so reka opens the
 * popup with its usual delay, as if it had been mounted all along.
 *
 * The shell listens for what the reka trigger of that `kind` opens on, so it
 * mounts in the same cases. Touch screens do not hover: there a tooltip never
 * mounts, and a hover card mounts only when a tap focuses its trigger.
 *
 * Mounting replaces the trigger element, because its ancestors change from
 * `Slot` to reka's root and trigger. Focus and text selection inside the
 * trigger move to the new element. Fields that cannot report their
 * selection, such as `type="number"`, would lose it. When Tab brought focus to
 * one, the browser had selected its whole value, so the new field selects it
 * again. Otherwise, while one of them has focus, the overlay waits and mounts
 * once the field loses focus.
 *
 * Call it from the overlay's `setup`, and render the full overlay as its root
 * once `mounted` is true.
 */
export function useDeferredTrigger(kind: 'tooltip' | 'hoverCard') {
  trackTabKey()
  const instance = getCurrentInstance()!
  const mounted = ref(false)
  let unmounting = false
  onBeforeUnmount(() => {
    unmounting = true
  })
  // Reka's tooltip ignores focus that comes from a press (a click or a tap),
  // so a pressed tooltip trigger does not mount either. Its hover card opens
  // on any focus.
  let pressed = false
  let stopPointerHandoff: (() => void) | undefined
  let mountOnBlur = false

  function mount(event?: Event, shell = event?.currentTarget, viaTab = false) {
    if (mounted.value || unmounting) return
    if (event && (!(shell instanceof Element) || !shell.isConnected)) return
    if (shell instanceof Element && hasHiddenSelection(shell) && !viaTab) {
      mountOnBlur = true
      return
    }
    mounted.value = true
    if (!event || !(shell instanceof Element)) return
    const focus = captureFocus(shell, viaTab)
    const parent =
      shell.parentElement ??
      (shell.parentNode instanceof ShadowRoot ? shell.parentNode.host : null)

    // Render now rather than on the next tick, so reka starts its hover-delay
    // timer in the same task as the real event, as it did when it was mounted
    // from the start. Tests that hover and then advance a fake clock rely on it.
    instance.update()
    const root = firstElement(instance.subTree.el)
    if (!root) return
    const trigger = root.matches('[data-slot="trigger"]')
      ? root
      : (root.querySelector('[data-slot="trigger"]') ?? root)
    const gotFocus = receivesEvent(trigger, 'focus', () =>
      focus?.restore(trigger),
    )
    if (
      event.type === 'pointermove' &&
      event instanceof PointerEvent &&
      event.isTrusted
    ) {
      stopPointerHandoff = trackPointerHandoff(trigger, parent, event.pointerId)
    }
    replay(event, trigger, gotFocus)
  }

  function onPointer(event: Event) {
    if (readPointerType(event) !== 'touch') mount(event)
  }

  function onFocus(event: Event) {
    if (pressed) return
    const shell = event.currentTarget
    const viaTab = lastKeyWasTab
    void nextTick(() => mount(event, shell, viaTab))
  }

  function onFocusout(event: FocusEvent) {
    const shell = event.currentTarget as Element
    // Mounting without a focus event would drop focus that stays inside.
    if (!mountOnBlur || shell.contains(event.relatedTarget as Node)) return
    mountOnBlur = false
    void nextTick(() => mount())
  }

  function onPointerdown() {
    if (kind !== 'tooltip') return
    pressed = true
    document.addEventListener(
      'pointerup',
      () => setTimeout(() => (pressed = false), 1),
      { once: true },
    )
  }

  /** Props for the `Slot` that renders the trigger before mounting. */
  const shellProps = {
    'data-slot': 'trigger',
    'data-state': 'closed',
    'data-grace-area-trigger': '',
    // Reka's tooltip opens on pointermove, its hover card on pointerenter.
    [kind === 'tooltip' ? 'onPointermove' : 'onPointerenter']: onPointer,
    // `focus` covers the trigger itself, `focusin` its descendants.
    onFocus,
    onFocusin: onFocus,
    onFocusout,
    onPointerdown,
  }

  function stopHandoff() {
    stopPointerHandoff?.()
    stopPointerHandoff = undefined
  }

  return { mounted, mount, shellProps, stopHandoff }
}

// Replaying a move starts Reka's timer without making the browser enter the
// new trigger. If the next native move lands elsewhere, the browser may never
// send the trigger the leave event that clears the timer and resets hover.
function trackPointerHandoff(
  trigger: Element,
  parent: Element | null,
  pointerId: number,
) {
  const controller = new AbortController()
  const stop = () => controller.abort()
  const options = { capture: true, signal: controller.signal }
  function matchesPointer(event: PointerEvent) {
    return event.isTrusted && event.pointerId === pointerId
  }

  function onBoundary(event: Event) {
    if (event instanceof PointerEvent && matchesPointer(event)) stop()
  }

  function checkExit(event: Event) {
    if (!(event instanceof PointerEvent) || !matchesPointer(event)) return
    stop()
    if (!trigger.isConnected || event.composedPath().includes(trigger)) return

    // The document's event path hides triggers in closed shadow roots.
    const root = trigger.getRootNode()
    if (
      event.type === 'pointermove' &&
      root instanceof ShadowRoot &&
      trigger.contains(root.elementFromPoint(event.clientX, event.clientY))
    ) {
      return
    }

    const relatedTarget =
      event.type === 'pointermove' ? event.target : event.relatedTarget
    dispatchPointerEvent(trigger, 'pointerleave', event, relatedTarget)
  }

  trigger.ownerDocument.addEventListener('pointermove', checkExit, options)
  // The original trigger's parent survives the swap and receives its own
  // leave on viewport exit, even if no more moves arrive in this document.
  parent?.addEventListener('pointerleave', checkExit, {
    signal: controller.signal,
  })
  trigger.addEventListener('pointerenter', onBoundary, options)
  trigger.addEventListener('pointerleave', onBoundary, options)
  return stop
}

// Sends the event that mounted the overlay to the new trigger, so reka runs
// its own open logic: hover delay, skip delay, touch filtering.
function replay(event: Event, trigger: Element, gotFocus: boolean) {
  if (event.type === 'pointermove' || event.type === 'pointerenter') {
    dispatchPointerEvent(trigger, event.type, event)
    return
  }
  // Reka opens on a `focus` event that reaches the trigger. A descendant's
  // focus only arrives as `focusin`, so it is not sent again. Restoring focus
  // already sends `focus`, unless the window does not have focus. Reka must
  // see it exactly once: a hover card starts an open timer for each one.
  if (event.type === 'focus' && !gotFocus) {
    trigger.dispatchEvent(new FocusEvent('focus'))
  }
}

function readPointerType(event: Event) {
  if ('pointerType' in event && typeof event.pointerType === 'string') {
    return event.pointerType
  }
}

function dispatchPointerEvent(
  trigger: Element,
  type: 'pointermove' | 'pointerenter' | 'pointerleave',
  source: Event,
  relatedTarget?: EventTarget | null,
) {
  // Plain synthetic events can carry some or none of these fields.
  const { pointerId, isPrimary, clientX, clientY } =
    source instanceof PointerEvent
      ? source
      : {
          pointerId:
            'pointerId' in source && typeof source.pointerId === 'number'
              ? source.pointerId
              : undefined,
          isPrimary:
            'isPrimary' in source && typeof source.isPrimary === 'boolean'
              ? source.isPrimary
              : undefined,
          clientX:
            'clientX' in source && typeof source.clientX === 'number'
              ? source.clientX
              : undefined,
          clientY:
            'clientY' in source && typeof source.clientY === 'number'
              ? source.clientY
              : undefined,
        }
  trigger.dispatchEvent(
    new PointerEvent(type, {
      pointerId,
      pointerType: readPointerType(source) ?? 'mouse',
      isPrimary,
      clientX,
      clientY,
      relatedTarget,
    }),
  )
}

// The first element a rendered tree starts with. Reka's root renders a
// fragment, whose node is an empty text anchor placed before the trigger.
// Vue types a rendered node loosely, as any renderer's node.
function firstElement(node: unknown): Element | null {
  if (node instanceof Element) return node
  if (node instanceof CharacterData) return node.nextElementSibling
  return null
}

// Runs `action` and reports whether it dispatched `type` on `target`.
// Focus events dispatch synchronously inside `focus()`.
function receivesEvent(target: Element, type: string, action: () => void) {
  let received = false
  const listener = () => (received = true)
  target.addEventListener(type, listener)
  action()
  target.removeEventListener(type, listener)
  return received
}

// Remembers where focus is inside the trigger by child position, so it can be
// put back in the same place once the trigger element is replaced.
function captureFocus(shell: Element, viaTab: boolean) {
  const active = document.activeElement
  if (!active || !shell.contains(active)) return

  const path: number[] = []
  for (let node = active; node !== shell; node = node.parentElement!) {
    path.unshift(Array.from(node.parentElement!.children).indexOf(node))
  }
  const selection = isTextField(active)
    ? ([
        active.selectionStart,
        active.selectionEnd,
        active.selectionDirection ?? undefined,
      ] as const)
    : null

  return {
    restore(trigger: Element) {
      let target: Element | undefined = trigger
      for (const index of path) target = target?.children[index]
      if (!(target instanceof HTMLElement)) return
      target.focus({ preventScroll: true })
      if (!isTextField(target)) return
      if (viaTab && hiddenSelectionTypes.has(target.type))
        return target.select()
      if (!selection) return
      try {
        target.setSelectionRange(...selection)
      } catch {
        // Inputs like type="email" do not support selection ranges.
      }
    },
  }
}

// Whether the last key or pointer press was Tab, so a focus it causes is
// known to come with the browser's select-all. One listener per document.
let lastKeyWasTab = false
let trackingTab = false
function trackTabKey() {
  if (trackingTab || typeof document === 'undefined') return
  trackingTab = true
  const options = { capture: true, passive: true }
  document.addEventListener(
    'keydown',
    (event) => (lastKeyWasTab = event.key === 'Tab'),
    options,
  )
  document.addEventListener(
    'pointerdown',
    () => (lastKeyWasTab = false),
    options,
  )
}

// Inputs you type into that hide their selection from scripts.
const hiddenSelectionTypes = new Set(
  'date datetime-local email month number time week'.split(' '),
)

function hasHiddenSelection(shell: Element) {
  const active = document.activeElement
  return (
    active instanceof HTMLInputElement &&
    shell.contains(active) &&
    hiddenSelectionTypes.has(active.type)
  )
}

function isTextField(
  element: Element,
): element is HTMLInputElement | HTMLTextAreaElement {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement
  )
}
