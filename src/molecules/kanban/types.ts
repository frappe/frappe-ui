import type { Component } from 'vue'

/** A record on the board. Any plain object; the board reads two fields from it: the one named by `groupBy` and the one named by `itemKey`. The default card also reads `title` and `subtitle`. */
export type KanbanItem = Record<string, any>

/** A column's value, matched with `===` against each item's `groupBy` field. */
export type KanbanColumnValue = string | number

/** A finished move, emitted with `move`. */
export interface KanbanMoveEvent {
  /** The item as it was before the move */
  item: KanbanItem
  /** The column it came from */
  from: KanbanColumnValue
  /** The column it landed in, the same as `from` for a reorder */
  to: KanbanColumnValue
  /** Its position in `to`, counted after the move */
  index: number
}

export interface KanbanProps {
  /**
   * How columns are drawn. `ghost` has no background and washes the column
   * under the pointer or a held card; `subtle` fills every column in gray.
   * @default 'ghost'
   */
  variant?: 'ghost' | 'subtle'
  /** Name of the item field that holds its column's `value` */
  groupBy: string
  /**
   * Name of the item field that holds its unique id
   * @default 'name'
   */
  itemKey?: string
  /** Shows skeleton cards in every column instead of the items */
  loading?: boolean
  /** Turns off moving cards. Cards still emit `activate`. */
  disabled?: boolean
}

export interface KanbanEmits {
  /** A card was dropped somewhere new, by pointer or keyboard. Not emitted for a drop in the same place. */
  move: [move: KanbanMoveEvent]
  /** A card was clicked, or Enter was pressed on it */
  activate: [item: KanbanItem]
}

/** One stage on the board. */
export interface KanbanColumnProps {
  /** Matched against each item's `groupBy` field */
  value: KanbanColumnValue
  /** Shown in the column header */
  label: string
  /** Colour of the dot before the label. Without one, the dot is gray. */
  color?: 'gray' | 'blue' | 'green' | 'amber' | 'red' | 'violet'
  /** Shown instead of the dot: a `lucide-*` name or a component */
  icon?: string | Component
}

export interface KanbanColumnSlotProps {
  column: KanbanColumnProps
  /** The column's items, in order */
  items: KanbanItem[]
}

export interface KanbanCardsSlotProps {
  item: KanbanItem
  /** The item's position in its column */
  index: number
}

export interface KanbanCardProps {
  /** The record this card shows and moves */
  item: KanbanItem
}
