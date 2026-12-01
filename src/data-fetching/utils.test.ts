/** @vitest-environment node */

import { computed, ref } from 'vue'
import { afterEach, describe, it, expect, vi } from 'vitest'
import { idbStore } from './idbStore'
import { signInAs } from '../mocks/utils'
import {
  makeGetParams,
  parseFilters,
  purgeOtherUsersCache,
  withCacheNamespace,
} from './utils'
import type { Filters } from './useList/types'

describe('parseFilters', () => {
  it('preserves multiple conditions on the same field in request parameters', () => {
    const filters: Filters = [
      ['amount', '>', 100],
      ['amount', '<', 500],
    ]
    const params = new URLSearchParams(
      makeGetParams({ filters: JSON.stringify(parseFilters(filters)) }),
    )
    expect(JSON.parse(params.get('filters')!)).toEqual(filters)
  })

  it('resolves reactive tuple values without changing the input', () => {
    const minimum = ref(100)
    const filters: Filters = [
      ['amount', '>', minimum],
      ['amount', '<', () => minimum.value + 400],
      ['status', 'in', ['Open', 'Pending']],
    ]
    const parsed = computed(() => parseFilters(filters))
    expect(parsed.value).toEqual([
      ['amount', '>', 100],
      ['amount', '<', 500],
      ['status', 'in', ['Open', 'Pending']],
    ])
    minimum.value = 200
    expect(parsed.value).toEqual([
      ['amount', '>', 200],
      ['amount', '<', 600],
      ['status', 'in', ['Open', 'Pending']],
    ])
    expect(filters[0][2]).toBe(minimum)
  })

  it('accepts refs and getters for the complete filter list', () => {
    const filters = ref<Filters>([['amount', '>', 0]])
    expect(parseFilters(filters)).toEqual([['amount', '>', 0]])
    expect(parseFilters(() => filters.value)).toEqual([['amount', '>', 0]])
    filters.value = [['enabled', '=', false]]
    expect(parseFilters(filters)).toEqual([['enabled', '=', false]])
  })

  it('applies the existing like normalization to list filters', () => {
    expect(
      parseFilters([
        ['name', 'like', 'alice'],
        ['name', 'like', 'a%'],
        ['name', 'like', ''],
        ['amount', 'like', 0],
      ]),
    ).toEqual([
      ['name', 'like', '%alice%'],
      ['name', 'like', 'a%'],
      ['amount', 'like', '%0%'],
    ])
  })

  it('omits empty filters in either form', () => {
    expect(parseFilters({})).toBeNull()
    expect(parseFilters([])).toBeNull()
    expect(parseFilters([['name', 'like', '']])).toBeNull()
  })

  it('preserves the object form and its reactive values', () => {
    expect(
      parseFilters({
        enabled: ref(false),
        amount: ['>', () => 0],
        status: ['in', ['Open', 'Pending']],
        name: ['like', 'alice'],
        empty: ['like', ''],
      }),
    ).toEqual({
      enabled: false,
      amount: ['>', 0],
      status: ['in', ['Open', 'Pending']],
      name: ['like', '%alice%'],
    })
  })
})

it('makeGetParams sends values other than plain objects and arrays as is', () => {
  const date = new Date('2026-01-02T03:04:05Z')
  const query = makeGetParams({
    doctype: 'ToDo',
    limit: 20,
    debug: true,
    filters: '{"status":"Open"}',
    since: date,
    skippedNull: null,
    skippedUndefined: undefined,
    skippedEmpty: {},
  })
  expect(Object.fromEntries(new URLSearchParams(query))).toEqual({
    doctype: 'ToDo',
    limit: '20',
    debug: 'true',
    filters: '{"status":"Open"}',
    since: String(date),
  })
})

describe('purgeOtherUsersCache', () => {
  const alice = 'ns:alice%40example.com:'
  const bob = 'ns:bob%40example.com:'
  const seed = () =>
    Promise.all(
      [
        `${alice}doc:v2:ToDo\x00a`,
        `${alice}["useList:v2","todos"]`,
        `${alice}["useCall:v2","stats"]`,
        `${bob}doc:v2:ToDo\x00b`,
        'doc:v2:ToDo\x00public',
      ].map((key) => idbStore.set(key, { key })),
    )
  const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

  afterEach(async () => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    for (const key of await idbStore.keys()) await idbStore.delete(key)
  })

  it("on a user switch, deletes the other users' docs, lists and calls", async () => {
    await idbStore.set('meta:cache-user', 'alice@example.com')
    await seed()
    await purgeOtherUsersCache('bob@example.com')
    expect((await idbStore.keys()).sort()).toEqual(
      [
        `${bob}doc:v2:ToDo\x00b`,
        'doc:v2:ToDo\x00public',
        'meta:cache-user',
      ].sort(),
    )
  })

  it('for the same user as last time, scans and deletes nothing', async () => {
    await idbStore.set('meta:cache-user', 'bob@example.com')
    await seed()
    const keys = vi.spyOn(idbStore, 'keys')
    await purgeOtherUsersCache('bob@example.com')
    expect(keys).not.toHaveBeenCalled()
    expect(await idbStore.keys()).toHaveLength(6)
  })

  it('runs on the first cached access after the user changes', async () => {
    await idbStore.set('meta:cache-user', 'alice@example.com')
    await seed()
    signInAs('bob@example.com')
    expect(withCacheNamespace('k')).toBe(`${bob}k`)
    await flush()
    expect(await idbStore.get(`${alice}["useList:v2","todos"]`)).toBe(null)
    expect(await idbStore.get(`${bob}doc:v2:ToDo\x00b`)).not.toBe(null)
  })

  it.each([
    ['no session', null],
    ['a guest', 'Guest'],
  ])('with %s, deletes nothing', async (_, user) => {
    await seed()
    signInAs(user)
    expect(withCacheNamespace('k')).toBe('k')
    await flush()
    expect(await idbStore.keys()).toHaveLength(5)
  })
})
