import { computed, ref, shallowReactive, type Ref } from 'vue'
import type { KanbanColumnEntry } from './kanban-context'
import type { KanbanColumnValue, KanbanItem, KanbanMoveEvent } from './types'

export type DragMode = 'pointer' | 'keyboard'

/** How long a put-down card is marked as landed, past its first frame. */
const LANDED_MS = 50

interface DragOptions {
  items: Ref<KanbanItem[]>
  columns: () => KanbanColumnEntry[]
  groupBy: () => string
  itemKey: () => string
  /** A drop somewhere new. */
  onMove: (move: KanbanMoveEvent) => void
  announce: (message: string) => void
}

/**
 * The board's drag state, shared by pointer and keyboard moves. The dragged
 * item never leaves the caller's data during a drag: each column's list is
 * derived, with the item taken out of `from` and shown at `index` in `to`.
 */
export function useKanbanDrag(options: DragOptions) {
  // Shallow, so `item` stays the caller's object rather than a proxy of it.
  const state = shallowReactive({
    item: null as KanbanItem | null,
    mode: null as DragMode | null,
    from: null as KanbanColumnValue | null,
    fromIndex: -1,
    to: null as KanbanColumnValue | null,
    index: -1,
  })

  const keyOf = (item: KanbanItem) => item[options.itemKey()]
  const dragKey = computed(() => (state.item ? keyOf(state.item) : null))
  // The card that has just been put down takes its place without the fade a
  // card arriving by a data change gets: its own glide already brought it.
  const landedKey = ref<unknown>(null)

  // Grouped by value alone, so a column's cards render before it registers.
  const groups = computed(() => {
    const out = new Map<KanbanColumnValue, KanbanItem[]>()
    for (const item of options.items.value ?? []) {
      const value = item[options.groupBy()]
      const list = out.get(value)
      if (list) list.push(item)
      else out.set(value, [item])
    }
    return out
  })

  // Columns the drag does not touch keep their array, so they do not re-render.
  const displayed = computed(() => {
    if (!state.item) return groups.value
    const out = new Map(groups.value)
    for (const value of new Set([state.from!, state.to!])) {
      const list = (groups.value.get(value) ?? []).filter(
        (i) => keyOf(i) !== dragKey.value,
      )
      if (value === state.to) list.splice(state.index, 0, state.item)
      out.set(value, list)
    }
    return out
  })

  function start(item: KanbanItem, mode: DragMode) {
    const from = item[options.groupBy()]
    const index =
      groups.value.get(from)?.findIndex((i) => keyOf(i) === keyOf(item)) ?? -1
    Object.assign(state, {
      item,
      mode,
      from,
      fromIndex: index,
      to: from,
      index,
    })
    options.announce(
      `Picked up ${labelOf(item)}. ${position()}` +
        (mode === 'keyboard'
          ? ' Use the arrow keys to move it, Space to drop, Escape to cancel.'
          : ''),
    )
  }

  /** Shows the dragged item at `index` in `to`, counted without the item. */
  function moveTo(to: KanbanColumnValue, index: number) {
    if (!state.item || (state.to === to && state.index === index)) return
    state.to = to
    state.index = index
    if (state.mode === 'keyboard') options.announce(position())
  }

  function drop() {
    const { item, from, to, index, fromIndex } = state
    if (!item) return
    reset()
    if (from === to && index === fromIndex) {
      options.announce(`${labelOf(item)} dropped where it was.`)
      return
    }
    options.onMove({ item, from: from!, to: to!, index })
    options.announce(`Dropped ${labelOf(item)} in ${columnLabel(to!)}.`)
  }

  function cancel() {
    const item = state.item
    if (!item) return
    reset()
    options.announce(`Move cancelled. ${labelOf(item)} is back where it was.`)
  }

  function reset() {
    landedKey.value = dragKey.value
    window.setTimeout(() => (landedKey.value = null), LANDED_MS)
    Object.assign(state, {
      item: null,
      mode: null,
      from: null,
      fromIndex: -1,
      to: null,
      index: -1,
    })
  }

  function position() {
    const count = displayed.value.get(state.to!)?.length ?? 0
    return `${columnLabel(state.to!)}, position ${state.index + 1} of ${count}.`
  }

  function columnLabel(value: KanbanColumnValue) {
    return (
      options.columns().find((c) => c.props.value === value)?.props.label ??
      value
    )
  }

  function labelOf(item: KanbanItem) {
    return String(item.title ?? keyOf(item))
  }

  return {
    state,
    dragKey,
    landedKey,
    displayed,
    keyOf,
    start,
    moveTo,
    drop,
    cancel,
  }
}

export type KanbanDrag = ReturnType<typeof useKanbanDrag>
