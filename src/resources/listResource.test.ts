/**
 * @vitest-environment node
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { reactive, ref, watchEffect } from 'vue'
import { createListResource, getCachedListResource } from './listResource'
import { setConfig } from '../utils/config'

function makeUsers(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    name: `USER-${i + 1}`,
    status: 'Active',
  }))
}

describe('createListResource', () => {
  let users: any[]
  let getListCallCount: number

  beforeEach(() => {
    users = makeUsers(5)
    getListCallCount = 0
    setConfig('resourceFetcher', async (options: any) => {
      if (options.url === 'frappe.client.get_list') {
        getListCallCount++
        let { start = 0, limit_page_length = 20 } = options.params
        return users.slice(start, start + limit_page_length)
      }
      if (options.url === 'frappe.client.insert') {
        let doc = {
          name: `USER-${users.length + 1}`,
          ...options.params.doc,
        }
        users.push(doc)
        return doc
      }
      if (options.url === 'frappe.client.set_value') {
        let { name, fieldname } = options.params
        let doc = users.find((u) => u.name === name)
        Object.assign(doc, fieldname)
        // a fresh object, distinct from the one already sitting in
        // list.data — otherwise the assertion below would pass even if
        // updateRowInListResource were deleted, because get_list and
        // set_value would be handing out the same row reference
        return { ...doc }
      }
      throw new Error(`unexpected request to ${options.url}`)
    })
  })

  afterEach(() => {
    setConfig('resourceFetcher', undefined)
  })

  it('requires a doctype', () => {
    expect(() => createListResource({})).toThrow(
      'List resource requires doctype',
    )
  })

  it('fetches the first page with default props', async () => {
    let list = createListResource({
      doctype: 'ListResourceTestPage',
      pageLength: 2,
      auto: false,
    })

    await list.list.fetch()

    expect(list.data!.map((u: any) => u.name)).toEqual(['USER-1', 'USER-2'])
    expect(list.hasPreviousPage).toBe(false)
    expect(list.hasNextPage).toBe(true)
  })

  it('hasNextPage is false once a page comes back short of pageLength', async () => {
    let list = createListResource({
      doctype: 'ListResourceTestLastPage',
      pageLength: 20,
      auto: false,
    })

    await list.list.fetch()

    // 5 users on a 20-row page: the page is short, so there is no next page
    expect(list.data).toHaveLength(5)
    expect(list.hasNextPage).toBe(false)
  })

  it('paginates forward and back with next()/previous()', async () => {
    let list = createListResource({
      doctype: 'ListResourceTestPaginate',
      pageLength: 2,
      auto: false,
    })
    await list.list.fetch()

    list.next()
    await list.list.promise
    expect(list.start).toBe(2)
    expect(list.data!.map((u: any) => u.name)).toEqual([
      'USER-1',
      'USER-2',
      'USER-3',
      'USER-4',
    ])
    expect(list.hasPreviousPage).toBe(true)

    list.previous()
    await list.list.promise
    expect(list.start).toBe(0)
    expect(list.data!.map((u: any) => u.name)).toEqual(['USER-1', 'USER-2'])
  })

  it('shows only the fetched page with append: false', async () => {
    let list = createListResource({
      doctype: 'ListResourceTestAppend',
      pageLength: 2,
      append: false,
    })
    let names = () => list.data!.map((u: any) => u.name)
    await list.list.fetch()

    // jump past page 2
    list.start = 4
    await list.reload()
    expect(names()).toEqual(['USER-5'])
    expect(list.start).toBe(4)
    expect(list.hasNextPage).toBe(false)
    expect(list.hasPreviousPage).toBe(true)

    list.previous()
    await list.list.promise
    expect(names()).toEqual(['USER-3', 'USER-4'])

    // a write refetches the page on screen
    await list.insert.submit({ status: 'Active' })
    await list.list.promise
    expect(names()).toEqual(['USER-3', 'USER-4'])
  })

  it('inserting a row refreshes the list', async () => {
    let list = createListResource({
      doctype: 'ListResourceTestInsert',
      pageLength: 20,
      auto: false,
    })
    await list.list.fetch()
    expect(list.data).toHaveLength(5)

    await list.insert.submit({ status: 'Active' })
    await list.list.promise
    expect(list.data).toHaveLength(6)
  })

  it('setValue updates the matching row in place, without a refetch', async () => {
    let list = createListResource({
      doctype: 'ListResourceTestSetValue',
      pageLength: 20,
      auto: false,
    })
    await list.list.fetch()
    expect(getListCallCount).toBe(1)

    await list.setValue.submit({ name: 'USER-2', status: 'Inactive' })

    // no second list.list fetch — the row updates in place
    expect(getListCallCount).toBe(1)
    expect(list.getRow('USER-2').status).toBe('Inactive')
    expect(list.data!.find((u: any) => u.name === 'USER-1').status).toBe(
      'Active',
    )
  })

  it('caches by cache key and reuses the same reactive resource', () => {
    let list = createListResource({
      doctype: 'ListResourceTestCache',
      cache: 'list-resource-test-cache-key',
      auto: false,
    })

    expect(
      createListResource({
        doctype: 'ListResourceTestCache',
        cache: 'list-resource-test-cache-key',
        auto: false,
      }),
    ).toBe(list)
    expect(getCachedListResource('list-resource-test-cache-key')).toBe(list)
  })

  it('reload() re-fetches from the start, then restores pagination state', async () => {
    let list = createListResource({
      doctype: 'ListResourceTestReload',
      pageLength: 2,
      auto: false,
    })
    await list.list.fetch()
    list.next()
    await list.list.promise
    expect(list.start).toBe(2)
    expect(list.data).toHaveLength(4)

    // mutate the backing store so a real re-fetch is observable
    users[0].status = 'Inactive'

    await list.reload()

    // pagination state is restored to what it was before reload()
    expect(list.start).toBe(2)
    expect(list.pageLength).toBe(2)
    // the accumulated 4 rows are still there, freshly re-fetched
    expect(list.data).toHaveLength(4)
    expect(list.data!.map((u: any) => u.name)).toEqual([
      'USER-1',
      'USER-2',
      'USER-3',
      'USER-4',
    ])
    expect(list.data![0].status).toBe('Inactive')
    // hasPreviousPage reflects the restored start, not the temporary 0 used
    // for the single-page re-fetch inside reload()
    expect(list.hasPreviousPage).toBe(true)
  })

  it('uses its own resourceFetcher for every request', async () => {
    const urls: string[] = []
    const list = createListResource({
      doctype: 'ListResourceTestFetcher',
      resourceFetcher: async (options: any) => {
        urls.push(options.url)
        return options.url === 'frappe.client.get_list' ? users : {}
      },
    })

    await list.list.fetch()
    await list.insert.submit({ status: 'Active' })
    await list.list.promise

    expect(list.data).toHaveLength(5)
    expect(urls).toEqual([
      'frappe.client.get_list',
      'frappe.client.insert',
      'frappe.client.get_list',
    ])
    expect(getListCallCount).toBe(0)
  })
})

describe('createListResource overlapping loads', () => {
  // Each request waits for the next delay. A negative delay fails instead.
  function delayedList(delays: number[], options = {}) {
    return createListResource({
      doctype: 'User',
      pageLength: 2,
      filters: { team: 'a' },
      resourceFetcher: ({ params }: any) => {
        const delay = delays.shift()!
        const rows = Array.from({ length: params.limit }, (_, i) => ({
          name: `${params.filters.team}${params.start + i + 1}`,
        }))
        return new Promise((resolve, reject) =>
          setTimeout(
            () => (delay < 0 ? reject(new Error('failed')) : resolve(rows)),
            Math.abs(delay),
          ),
        )
      },
      ...options,
    }) as any
  }
  const names = (list: any) => list.data?.map((row: any) => row.name).join(' ')
  const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

  it('keeps the newer filter when the older answer arrives last', async () => {
    const onSuccess = vi.fn()
    const transform = vi.fn()
    const list = delayedList([40, 10], { onSuccess, transform })
    const older = list.list.fetch()
    list.filters.team = 'b'
    await list.list.fetch()
    // The older call still settles with its own rows.
    expect(await older).toEqual([{ name: 'a1' }, { name: 'a2' }])

    expect(names(list)).toBe('b1 b2')
    expect(list.getRow('b1')).toEqual({ name: 'b1' })
    expect(onSuccess).toHaveBeenCalledTimes(2)
    expect(transform).toHaveBeenCalledTimes(2)
  })

  it('shows every answer when they arrive in order', async () => {
    const list = delayedList([10, 30])
    const older = list.list.fetch()
    list.update({ filters: { team: 'b' } })
    const newer = list.list.fetch()
    await older
    expect(names(list)).toBe('a1 a2')
    await newer
    expect(names(list)).toBe('b1 b2')
  })

  it('drops a late page of the previous filter', async () => {
    const list = delayedList([5, 40, 10])
    await list.list.fetch()
    list.next()
    list.update({ filters: { team: 'b' }, start: 0 })
    await list.list.fetch()
    await wait(50)
    expect(names(list)).toBe('b1 b2')
  })

  it('keeps every page when pages arrive out of order', async () => {
    const list = delayedList([5, 40, 10])
    await list.list.fetch()
    list.next()
    list.next()
    await wait(60)
    expect(names(list).split(' ').sort().join(' ')).toBe('a1 a2 a3 a4 a5 a6')
  })

  it('keeps a page that arrives after a plain reload', async () => {
    const list = delayedList([5, 40, 10])
    await list.list.fetch()
    list.next()
    await list.reload()
    await wait(50)
    expect(names(list)).toBe('a1 a2 a3 a4')
    expect(list.start).toBe(2)
  })

  it('with append: false, keeps the newest page when pages arrive out of order', async () => {
    const list = delayedList([5, 40, 10], { append: false })
    await list.list.fetch()
    list.next()
    list.next()
    await wait(60)
    expect(names(list)).toBe('a5 a6')
  })

  it('does not add a late reload to the rows of a newer page', async () => {
    const list = delayedList([5, 40, 10])
    await list.list.fetch()
    list.list.fetch()
    list.next()
    await wait(60)
    expect(names(list)).toBe('a1 a2 a3 a4')
  })

  it('does not make an outer watcher track the filters', async () => {
    const team = ref('a')
    const nested = reactive({ value: 'a' })
    const fetcher = vi.fn(async () => [])
    const list = createListResource({
      doctype: 'User',
      filters: { team, nested, in: [team] },
      resourceFetcher: fetcher,
    })
    const stop = watchEffect(() => list.list.fetch(), { flush: 'sync' })
    team.value = 'b'
    nested.value = 'b'
    expect(fetcher).toHaveBeenCalledTimes(1)
    stop()
  })

  it('accepts filters that JSON does not support', async () => {
    const list = delayedList([5], { filters: { team: 'a', id: BigInt(1) } })
    await list.list.fetch()
    expect(names(list)).toBe('a1 a2')
  })

  it('does not show an older answer after a newer load failed', async () => {
    const list = delayedList([5, 40, -10])
    await list.list.fetch()
    list.update({ filters: { team: 'b' } })
    const older = list.list.fetch()
    list.update({ filters: { team: 'c' } })
    await expect(list.list.fetch()).rejects.toThrow('failed')
    await older
    expect(names(list)).toBe('a1 a2')
    expect(list.list.error.message).toBe('failed')
  })

  it('fetchOne and runDocMethod update every row, in any order', async () => {
    const delays = [5, 40, 10, 40, 10]
    const list: any = createListResource({
      doctype: 'Overlap Row',
      resourceFetcher: ({ url, params }: any) => {
        const row = (name: string, status: string) => ({
          doctype: 'Overlap Row',
          name,
          status,
        })
        let answer: any = [row('r1', 'old'), row('r2', 'old')]
        if (url === 'run_doc_method') answer = { docs: [row(params.dn, 'run')] }
        else if (params.filters) answer = [row(params.filters.name, 'fetched')]
        return new Promise((resolve) =>
          setTimeout(() => resolve(answer), delays.shift()),
        )
      },
    })
    const statuses = () => list.data.map((row: any) => row.status)
    await list.list.fetch()

    await Promise.all([list.fetchOne.submit('r1'), list.fetchOne.submit('r2')])
    expect(statuses()).toEqual(['fetched', 'fetched'])

    await Promise.all([
      list.runDocMethod.submit({ method: 'run', name: 'r1' }),
      list.runDocMethod.submit({ method: 'run', name: 'r2' }),
    ])
    expect(statuses()).toEqual(['run', 'run'])
  })
})
