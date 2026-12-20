import type { KanbanColumnValue, KanbanItem } from './types'

export interface MoveTarget {
  item: KanbanItem
  to: KanbanColumnValue
  /** Position in `to`, counted without the moved item */
  index: number
}

/**
 * Returns a new items array with `item` in column `to` at `index`. The moved
 * item is a shallow copy with its `groupBy` field set to `to`; no object the
 * caller passed is changed. Items in other columns keep their places.
 */
export function moveItem(
  items: KanbanItem[],
  { item, to, index }: MoveTarget,
  groupBy: string,
  itemKey: string,
): KanbanItem[] {
  const key = item[itemKey]
  const rest = items.filter((i) => i[itemKey] !== key)
  const moved = { ...item, [groupBy]: to }
  const target = rest.filter((i) => i[groupBy] === to)

  if (index < target.length) {
    rest.splice(rest.indexOf(target[index]), 0, moved)
  } else if (target.length) {
    rest.splice(rest.indexOf(target[target.length - 1]) + 1, 0, moved)
  } else {
    rest.push(moved)
  }
  return rest
}
