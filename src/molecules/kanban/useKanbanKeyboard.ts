import { nextTick, onBeforeUnmount, type Ref } from 'vue'
import type { KanbanColumnEntry } from './kanban-context'
import type { KanbanDrag } from './useKanbanDrag'
import type { KanbanItem } from './types'

interface KeyboardOptions {
  root: Ref<HTMLElement | null>
  drag: KanbanDrag
  /** The columns in DOM order. */
  columns: () => KanbanColumnEntry[]
  disabled: () => boolean
  activate: (item: KanbanItem) => void
}

/**
 * Keys on a focused card. Arrows move focus between cards; Enter activates.
 * Space picks the card up; then arrows move it, Space or Enter drops it and
 * Escape or Tab puts it back. Left and right follow the reading direction.
 */
export function useKanbanKeyboard(options: KeyboardOptions) {
  const { drag } = options

  function onCardKeydown(event: KeyboardEvent, item: KanbanItem) {
    // Keys pressed on a control inside the card belong to that control.
    if (event.target !== event.currentTarget) return
    const held =
      drag.state.mode === 'keyboard' && drag.dragKey.value === drag.keyOf(item)
    const handled = held ? moveHeld(event) : navigate(event, item)
    if (!handled) return
    event.preventDefault()
    // A held card can land in another column, which renders a new element.
    if (held || drag.dragKey.value === drag.keyOf(item)) focusLater(item)
  }

  function navigate(event: KeyboardEvent, item: KanbanItem) {
    const { key } = event
    if (key === 'Enter') {
      options.activate(item)
      return false
    }
    if (key === ' ') {
      if (!options.disabled() && !drag.state.item) {
        drag.start(item, 'keyboard')
        window.addEventListener('pointerdown', cancelOnPointer, true)
      }
      return true
    }
    const at = locate(item)
    if (!at) return false
    const step = stepOf(event)
    if (step.row) {
      const next = listAt(at.column)[at.index + step.row]
      if (next) focusLater(next)
      return Boolean(next)
    }
    if (step.column) {
      const next = neighbourColumn(
        at.column,
        step.column,
        (c) => listAt(c).length > 0,
      )
      if (next === null) return false
      const list = listAt(next)
      focusLater(list[Math.min(at.index, list.length - 1)])
      return true
    }
    return false
  }

  function moveHeld(event: KeyboardEvent) {
    const { key } = event
    if (key === ' ' || key === 'Enter') return end(drag.drop)
    if (key === 'Escape') return end(drag.cancel)
    if (key === 'Tab') {
      end(drag.cancel)
      return false
    }
    const column = columnIndex(drag.state.to)
    const step = stepOf(event)
    if (step.row) {
      const last = listAt(column).length - 1
      const index = clamp(drag.state.index + step.row, 0, last)
      drag.moveTo(drag.state.to!, index)
      return true
    }
    if (step.column) {
      const next = neighbourColumn(column, step.column, () => true)
      if (next === null) return true
      const others = listAt(next).length
      drag.moveTo(
        options.columns()[next].props.value,
        Math.min(drag.state.index, others),
      )
      return true
    }
    return false
  }

  function end(action: () => void) {
    window.removeEventListener('pointerdown', cancelOnPointer, true)
    action()
    return true
  }

  function cancelOnPointer() {
    end(drag.cancel)
  }

  function stepOf(event: KeyboardEvent) {
    const rtl =
      options.root.value &&
      getComputedStyle(options.root.value).direction === 'rtl'
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight'
    const back = rtl ? 'ArrowRight' : 'ArrowLeft'
    return {
      row: event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0,
      column: event.key === forward ? 1 : event.key === back ? -1 : 0,
    }
  }

  // The list shown in a column, which includes a held card where it now sits.
  function listAt(column: number) {
    const value = options.columns()[column]?.props.value
    return value === undefined ? [] : (drag.displayed.value.get(value) ?? [])
  }

  function locate(item: KanbanItem) {
    const columns = options.columns()
    for (let column = 0; column < columns.length; column++) {
      const key = drag.keyOf(item)
      const index = listAt(column).findIndex((i) => drag.keyOf(i) === key)
      if (index !== -1) return { column, index }
    }
    return null
  }

  function neighbourColumn(
    from: number,
    step: number,
    accept: (column: number) => boolean,
  ) {
    const count = options.columns().length
    for (let c = from + step; c >= 0 && c < count; c += step)
      if (accept(c)) return c
    return null
  }

  function columnIndex(value: unknown) {
    return options.columns().findIndex((c) => c.props.value === value)
  }

  function focusLater(item: KanbanItem) {
    nextTick(() => focusCard(drag.keyOf(item)))
  }

  function focusCard(key: unknown) {
    // A card that just moved columns briefly has a hidden leaving copy too.
    const selector = `[data-slot="kanban-card"][data-key="${CSS.escape(String(key))}"]:not(.kanban-leave-active)`
    const card = options.root.value?.querySelector<HTMLElement>(selector)
    card?.focus()
    card?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }

  onBeforeUnmount(() =>
    window.removeEventListener('pointerdown', cancelOnPointer, true),
  )

  return { onCardKeydown }
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max))
}
