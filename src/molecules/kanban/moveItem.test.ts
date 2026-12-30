import { describe, expect, it } from 'vitest'
import { moveItem } from './moveItem'
import type { KanbanItem } from './types'

const items = (): KanbanItem[] => [
  { id: 1, stage: 'a' },
  { id: 2, stage: 'b' },
  { id: 3, stage: 'a' },
  { id: 4, stage: 'b' },
]

const order = (list: KanbanItem[]) =>
  list.map((i) => `${i.id}${i.stage}`).join(' ')

describe('moveItem', () => {
  it('moves an item into another column before the item at index', () => {
    const list = items()
    const next = moveItem(
      list,
      { item: list[0], to: 'b', index: 1 },
      'stage',
      'id',
    )
    expect(order(next)).toBe('2b 3a 1b 4b')
  })

  it('appends after the last item of the column when index is past the end', () => {
    const list = items()
    const next = moveItem(
      list,
      { item: list[0], to: 'b', index: 9 },
      'stage',
      'id',
    )
    expect(order(next)).toBe('2b 3a 4b 1b')
  })

  it('reorders inside a column, counting without the moved item', () => {
    const list = items()
    const next = moveItem(
      list,
      { item: list[2], to: 'a', index: 0 },
      'stage',
      'id',
    )
    expect(order(next)).toBe('3a 1a 2b 4b')
  })

  it('puts an item into an empty column at the end of the array', () => {
    const list = items()
    const next = moveItem(
      list,
      { item: list[1], to: 'c', index: 0 },
      'stage',
      'id',
    )
    expect(order(next)).toBe('1a 3a 4b 2c')
  })

  it('returns a new array and a copy of the moved item', () => {
    const list = items()
    const next = moveItem(
      list,
      { item: list[0], to: 'b', index: 0 },
      'stage',
      'id',
    )
    expect(next).not.toBe(list)
    expect(list[0].stage).toBe('a')
    expect(next.find((i) => i.id === 1)).not.toBe(list[0])
    expect(next.filter((i) => i.id !== 1).every((i) => list.includes(i))).toBe(
      true,
    )
  })
})
