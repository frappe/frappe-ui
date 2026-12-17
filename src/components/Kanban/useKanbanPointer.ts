import { onBeforeUnmount, reactive, type Ref } from 'vue'
import type { KanbanDrag } from './useKanbanDrag'
import type { KanbanColumn, KanbanItem } from './types'

/** A touch must hold still this long before it lifts a card. */
const LIFT_DELAY_MS = 250
/** A held touch that drifts further than this is a scroll. */
const DRIFT_TOLERANCE_PX = 8
/** A mouse must move this far before a press becomes a drag. */
const MOUSE_THRESHOLD_PX = 4
/** Width of the edge zones that scroll the board and the columns. */
const EDGE_PX = 48
const MAX_SCROLL_STEP_PX = 14
/** How long the lifted card takes to glide onto its slot on release. */
const SETTLE_MS = 150

interface PointerOptions {
  root: Ref<HTMLElement | null>
  ghost: Ref<HTMLElement | null>
  drag: KanbanDrag
  columns: () => KanbanColumn[]
  disabled: () => boolean
}

interface Pending {
  item: KanbanItem
  el: HTMLElement
  startX: number
  startY: number
  mouse: boolean
  timer: number
}

/**
 * Pointer drag for the board: a mouse lifts a card after 4px of movement, a
 * touch after a 250ms hold. While lifted, a copy of the card follows the
 * pointer and the item's slot moves to the place under it. The edges of the
 * board and of the column under the pointer scroll.
 */
export function useKanbanPointer(options: PointerOptions) {
  const { drag } = options
  /** Size of the lifted card, which its slot keeps. */
  const size = reactive({ width: 0, height: 0, settling: false })
  const pointer = { x: 0, y: 0, offsetX: 0, offsetY: 0 }
  let pending: Pending | null = null
  let overColumn: HTMLElement | null = null
  let rafId = 0
  let settleTimer = 0
  let didDrag = false

  function onPointerDown(event: PointerEvent, item: KanbanItem) {
    didDrag = false
    if (options.disabled() || drag.state.item || pending) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (isControl(event)) return
    pointer.x = event.clientX
    pointer.y = event.clientY
    const mouse = event.pointerType === 'mouse'
    pending = {
      item,
      el: event.currentTarget as HTMLElement,
      startX: event.clientX,
      startY: event.clientY,
      mouse,
      timer: mouse ? 0 : window.setTimeout(lift, LIFT_DELAY_MS),
    }
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)
  }

  /** Whether the click that follows a pointerup belongs to a drag. */
  const wasDrag = () => didDrag

  function lift() {
    if (!pending) return
    const { item, el, timer } = pending
    clearTimeout(timer)
    pending = null
    didDrag = true
    const rect = el.getBoundingClientRect()
    size.width = rect.width
    size.height = rect.height
    pointer.offsetX = pointer.x - rect.left
    pointer.offsetY = pointer.y - rect.top
    drag.start(item, 'pointer')
    window.addEventListener('keydown', onKeydown)
    // Only a non-passive touchmove listener stops the browser from turning
    // the held touch into a scroll, which would cancel the drag.
    window.addEventListener('touchmove', preventDefault, { passive: false })
    navigator.vibrate?.(10)
    rafId = requestAnimationFrame(tick)
  }

  function onPointerMove(event: PointerEvent) {
    pointer.x = event.clientX
    pointer.y = event.clientY
    if (!pending) return
    const drift = Math.hypot(
      event.clientX - pending.startX,
      event.clientY - pending.startY,
    )
    if (pending.mouse && drift > MOUSE_THRESHOLD_PX) lift()
    else if (!pending.mouse && drift > DRIFT_TOLERANCE_PX) stop()
  }

  // Runs every frame, not only on pointermove: a pointer held at an edge keeps
  // scrolling, which moves the cards under it.
  function tick() {
    const ghost = options.ghost.value
    if (ghost) {
      const x = pointer.x - pointer.offsetX
      const y = pointer.y - pointer.offsetY
      ghost.style.transform = `translate(${x}px, ${y}px)`
    }
    autoscroll()
    updateSlot()
    rafId = requestAnimationFrame(tick)
  }

  // The index counts the other cards only, so a slot that already sits under
  // the pointer stays put instead of trading places with its neighbour.
  function updateSlot() {
    const columnEls = columnElements()
    for (let i = 0; i < columnEls.length; i++) {
      const rect = columnEls[i].getBoundingClientRect()
      if (pointer.x < rect.left || pointer.x > rect.right) continue
      overColumn = columnEls[i]
      const cards = overColumn.querySelectorAll<HTMLElement>(
        '[data-slot="kanban-card"]:not([data-dragging])',
      )
      drag.moveTo(options.columns()[i].value, indexAt(cards, pointer.y))
      return
    }
    // In the gap between columns the slot stays where it was.
  }

  function autoscroll() {
    const board = options.root.value
    if (board) {
      const r = board.getBoundingClientRect()
      board.scrollLeft += edgeStep(pointer.x, r.left, r.right)
    }
    const list = overColumn?.querySelector<HTMLElement>(
      '[data-slot="scroll-area-viewport"]',
    )
    if (list) {
      const r = list.getBoundingClientRect()
      list.scrollTop += edgeStep(pointer.y, r.top, r.bottom)
    }
  }

  function onPointerUp() {
    if (pending) return stop()
    if (!drag.state.item || size.settling) return
    cancelAnimationFrame(rafId)
    removeListeners()
    const slot = options.root.value?.querySelector('[data-dragging]')
    const ghost = options.ghost.value
    if (!slot || !ghost || prefersReducedMotion()) return finish()
    const rect = slot.getBoundingClientRect()
    size.settling = true
    ghost.style.transform = `translate(${rect.left}px, ${rect.top}px)`
    settleTimer = window.setTimeout(finish, SETTLE_MS)
  }

  function finish() {
    size.settling = false
    drag.drop()
  }

  function onPointerCancel() {
    if (pending) return stop()
    stop()
    drag.cancel()
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return
    event.preventDefault()
    onPointerCancel()
  }

  function stop() {
    if (pending) clearTimeout(pending.timer)
    pending = null
    overColumn = null
    cancelAnimationFrame(rafId)
    clearTimeout(settleTimer)
    size.settling = false
    removeListeners()
  }

  function removeListeners() {
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerCancel)
    window.removeEventListener('keydown', onKeydown)
    window.removeEventListener('touchmove', preventDefault)
  }

  function columnElements() {
    return Array.from(
      options.root.value?.querySelectorAll<HTMLElement>(
        '[data-slot="kanban-column"]',
      ) ?? [],
    )
  }

  onBeforeUnmount(stop)

  return { size, onPointerDown, wasDrag }
}

/** Number of cards whose middle is above `y`. Cards are in vertical order. */
function indexAt(cards: NodeListOf<HTMLElement>, y: number) {
  let low = 0
  let high = cards.length
  while (low < high) {
    const mid = (low + high) >> 1
    const r = cards[mid].getBoundingClientRect()
    if (y > r.top + r.height / 2) low = mid + 1
    else high = mid
  }
  return low
}

/** Scroll step for a pointer near either edge of a range, negative at the start. */
function edgeStep(at: number, start: number, end: number) {
  const step = (overshoot: number) =>
    Math.ceil((Math.min(overshoot, EDGE_PX) / EDGE_PX) * MAX_SCROLL_STEP_PX)
  if (at < start + EDGE_PX) return -step(start + EDGE_PX - at)
  if (at > end - EDGE_PX) return step(at - (end - EDGE_PX))
  return 0
}

/** A press on a button, link or field inside a card is a click, not a drag. */
function isControl(event: PointerEvent) {
  const target = event.target as HTMLElement
  const control = target.closest('button, a, input, textarea, select, label')
  return Boolean(
    control && (event.currentTarget as HTMLElement).contains(control),
  )
}

function preventDefault(event: Event) {
  event.preventDefault()
}

function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}
