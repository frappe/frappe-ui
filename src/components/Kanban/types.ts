import type { Component } from 'vue'

/** A record on the board. Any plain object; the board reads two fields from it: the one named by `groupBy` and the one named by `itemKey`. The default card also reads `title` and `subtitle`. */
export type KanbanItem = Record<string, any>

/** A column's value, matched with `===` against each item's `groupBy` field. */
export type KanbanColumnValue = string | number

/** One stage on the board. */
export interface KanbanColumn {
  /** Matched against each item's `groupBy` field */
  value: KanbanColumnValue
  /** Shown in the column header */
  label: string
  /** Colour of the dot before the label. Without one, the dot is gray. */
  color?: 'gray' | 'blue' | 'green' | 'amber' | 'red' | 'violet'
  /** Shown instead of the dot: a `lucide-*` name or a component */
  icon?: string | Component
}

/** A finished move, emitted with `move`. */
export interface KanbanMove {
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
  /** The stages, in order */
  columns: KanbanColumn[]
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
  move: [move: KanbanMove]
  /** A card was clicked, or Enter was pressed on it */
  activate: [item: KanbanItem]
}

export interface KanbanCardSlotProps {
  item: KanbanItem
  column: KanbanColumn
  /** The item's position in its column */
  index: number
}

export interface KanbanColumnSlotProps {
  column: KanbanColumn
  /** The column's items, in order */
  items: KanbanItem[]
}

export interface KanbanSlots {
  /** The inside of a card. The board keeps the card's border, padding and focus ring. */
  card?: (props: KanbanCardSlotProps) => any
  /** Replaces a column's header: the dot or icon, the label and the count */
  'column-header'?: (props: KanbanColumnSlotProps) => any
  /** Below a column's cards, such as an add button */
  'column-footer'?: (props: KanbanColumnSlotProps) => any
  /** Shown in a column with no items */
  empty?: (props: { column: KanbanColumn }) => any
}
