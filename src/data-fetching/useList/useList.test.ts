/**
 * @vitest-environment node
 */

import { reactive, ref } from 'vue'
import { http, HttpResponse } from 'msw'
import {
  baseUrl,
  signInAs,
  url,
  waitUntilValueChanges,
} from '../../mocks/utils'
import { server } from '../../mocks/node'
import { useList } from '../index'
import { idbStore } from '../idbStore'

describe('useList', () => {
  it('sends repeated field conditions and refetches when a tuple value changes', async () => {
    const received: unknown[] = []
    server.use(
      http.get(`${baseUrl}/api/v2/document/Invoice`, ({ request }) => {
        received.push(
          JSON.parse(new URL(request.url).searchParams.get('filters')!),
        )
        return HttpResponse.json({ data: [{ name: 'invoice-1' }] })
      }),
    )
    const minimum = ref(100)
    const invoices = useList({
      baseUrl,
      doctype: 'Invoice',
      filters: [
        ['amount', '>', minimum],
        ['amount', '<', 500],
      ],
      immediate: false,
    })
    await invoices.fetch()
    expect(received).toEqual([
      [
        ['amount', '>', 100],
        ['amount', '<', 500],
      ],
    ])
    expect(invoices.data).toEqual([{ name: 'invoice-1' }])

    minimum.value = 200
    await expect
      .poll(() => received)
      .toEqual([
        [
          ['amount', '>', 100],
          ['amount', '<', 500],
        ],
        [
          ['amount', '>', 200],
          ['amount', '<', 500],
        ],
      ])
    await expect.poll(() => invoices.loading).toBe(false)
  })

  it('it returns expected object', async () => {
    interface User {
      name: string
      email: string
    }

    let users = useList<User>({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      groupBy: 'name',
      orderBy: 'email asc',
      start: 0,
      limit: 2,
      immediate: false,
    })

    // Verify initial state
    expect(users.data).toBe(null)
    expect(users.error).toBe(null)
    expect(users.hasNextPage).toBe(true)
    expect(typeof users.fetch).toBe('function')

    // fetch
    await users.fetch()

    // Verify final state
    expect(users.data).toStrictEqual([
      { name: 'User1', email: 'user1@example.com' },
      { name: 'User2', email: 'user2@example.com' },
    ])
    expect(users.error).toBe(null)
    expect(users.isFinished).toBe(true)
    expect(users.loading).toBe(false)
  })

  it('shows initialData before the first response arrives', () => {
    interface User {
      name: string
      email: string
    }

    const users = useList<User>({
      baseUrl,
      doctype: 'User',
      initialData: [{ name: 'placeholder', email: 'placeholder@example.com' }],
      immediate: false,
    })

    expect(users.data).toEqual([
      { name: 'placeholder', email: 'placeholder@example.com' },
    ])
    expect(users.loading).toBe(false)
  })

  it('changes initialData rows before the first response arrives', () => {
    const users = useList({
      baseUrl,
      doctype: 'User',
      initialData: [
        { name: 'User1', email: 'user1@example.com' },
        { name: 'User2', email: 'user2@example.com' },
      ],
      immediate: false,
    })

    users.updateRow({ name: 'User1', email: 'changed@example.com' })
    users.removeRow('User2')

    expect(users.data).toStrictEqual([
      { name: 'User1', email: 'changed@example.com' },
    ])
  })

  it('transforms initialData like a response', () => {
    const users = useList({
      baseUrl,
      doctype: 'User',
      initialData: [{ name: 'User1', email: 'user1@example.com' }],
      transform: (rows) =>
        rows.map((row) => ({ ...row, email: row.email.toUpperCase() })),
      immediate: false,
    })

    expect(users.data).toStrictEqual([
      { name: 'User1', email: 'USER1@EXAMPLE.COM' },
    ])
  })

  it('transforms reactive initialData', () => {
    const users = useList({
      baseUrl,
      doctype: 'User',
      initialData: reactive([
        reactive({ name: 'User1', email: 'user1@example.com' }),
      ]),
      transform: (rows) =>
        rows.map((row) => ({ ...row, email: row.email.toUpperCase() })),
      immediate: false,
    })

    expect(users.data).toStrictEqual([
      { name: 'User1', email: 'USER1@EXAMPLE.COM' },
    ])
  })

  it('transforms initialData with reactive values inside a row', () => {
    const row = reactive({
      name: 'User1',
      email: 'user1@example.com',
      roles: ['Admin'],
    })
    const users = useList({
      baseUrl,
      doctype: 'User',
      // A spread reads `roles` through the proxy, so it stays reactive.
      initialData: [{ ...row }],
      transform: (rows) =>
        rows.map((row) => ({ ...row, email: row.email.toUpperCase() })),
      immediate: false,
    })

    expect(users.data).toStrictEqual([
      { name: 'User1', email: 'USER1@EXAMPLE.COM', roles: ['Admin'] },
    ])
  })

  it('does not save changed initialData rows over the cache', async () => {
    interface User {
      name: string
      email: string
    }
    const users = (initialData?: User[]) =>
      useList<User>({
        baseUrl,
        doctype: 'User',
        fields: ['name', 'email'],
        cacheKey: 'initial-users',
        limit: 2,
        immediate: false,
        initialData,
      })

    await users().fetch()

    const withInitialData = users([
      { name: 'User1', email: 'placeholder@example.com' },
    ])
    withInitialData.updateRow({ name: 'User1', email: 'changed@example.com' })

    const reopened = users()
    await vi.waitFor(() =>
      expect(reopened.data).toStrictEqual([
        { name: 'User1', email: 'user1@example.com' },
        { name: 'User2', email: 'user2@example.com' },
      ]),
    )
  })

  it('handles pagination correctly', async () => {
    const users = useList({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      limit: 2,
      immediate: false,
    })

    await users.fetch()

    expect(users.hasNextPage).toBe(true)
    expect(users.hasPreviousPage).toBe(false)
    expect(users.start).toBe(0)

    users.next()
    await waitUntilValueChanges(() => users.data)

    expect(users.start).toBe(2)
    expect(users.hasPreviousPage).toBe(true)
    expect(users.data).toStrictEqual([
      { name: 'User1', email: 'user1@example.com' },
      { name: 'User2', email: 'user2@example.com' },
      { name: 'User3', email: 'user3@example.com' },
      { name: 'User4', email: 'user4@example.com' },
    ])

    await users.previous()
    expect(users.start).toBe(0)
    expect(users.hasPreviousPage).toBe(false)
  })

  it('dynamic filters should refetch the list', async () => {
    const query = ref('user1')
    const users = useList({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      filters: {
        email: ['like', query],
      },
      limit: 3,
    })

    await waitUntilValueChanges(() => users.data)
    expect(users.data).toStrictEqual([
      { name: 'User1', email: 'user1@example.com' },
    ])

    query.value = 'user2'
    await waitUntilValueChanges(() => users.data)
    expect(users.data).toStrictEqual([
      { name: 'User2', email: 'user2@example.com' },
    ])
  })

  it('params are parsed and sent to server correctly', async () => {
    const query = ref('user1')
    const users = useList({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      filters: {
        name: 'User1',
        email: ['like', query],
      },
      limit: 2,
      immediate: false,
    })

    // intercept fetch and check request params
    const fetchSpy = vi.spyOn(global, 'fetch')

    await users.fetch()

    let searchParams = new URLSearchParams({
      fields: JSON.stringify(['name', 'email']),
      filters: JSON.stringify({
        name: 'User1',
        email: ['like', '%user1%'],
      }),
      start: '0',
      limit: '2',
    })

    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining(
        `${baseUrl}/api/v2/document/User?${searchParams.toString()}`,
      ),
      expect.any(Object),
    )

    fetchSpy.mockRestore()
  })

  it('transforms data using transform function', async () => {
    const users = useList({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      transform: (data) => {
        return data.map((user) => ({
          ...user,
          displayName: user.name.toUpperCase(),
        }))
      },
      immediate: false,
    })

    await users.fetch()
    // @ts-ignore
    expect(users.data[0].displayName).toBe('USER1')
  })

  it('handles errors correctly', async () => {
    let errorCaught = null
    const users = useList({
      baseUrl,
      doctype: 'InvalidDoctype',
      onError: (error) => {
        errorCaught = error
      },
      immediate: false,
    })

    await users.fetch()
    expect(users.error).toBeTruthy()
    expect(errorCaught).toBeTruthy()
  })

  it('it caches response if cacheKey is provided', async () => {
    interface User {
      name: string
      email: string
    }

    let users = useList<User>({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      orderBy: 'email asc',
      cacheKey: 'users',
      start: 0,
      limit: 2,
    })

    await waitUntilValueChanges(() => users.data)
    expect(users.data).toStrictEqual([
      { name: 'User1', email: 'user1@example.com' },
      { name: 'User2', email: 'user2@example.com' },
    ])

    let users2 = useList<User>({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      orderBy: 'email asc',
      cacheKey: 'users',
      start: 0,
      limit: 2,
      immediate: false,
    })

    await waitUntilValueChanges(() => users2.data)
    expect(users2.data).toStrictEqual([
      { name: 'User1', email: 'user1@example.com' },
      { name: 'User2', email: 'user2@example.com' },
    ])
  })

  it('keeps cached data visible when a refetch fails', async () => {
    interface User {
      name: string
      email: string
    }

    const cacheKey = 'offline-users'
    const cachedUsers = useList<User>({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      cacheKey,
      limit: 2,
    })

    await waitUntilValueChanges(() => cachedUsers.data)
    expect(cachedUsers.data).toStrictEqual([
      { name: 'User1', email: 'user1@example.com' },
      { name: 'User2', email: 'user2@example.com' },
    ])

    const offlineUsers = useList<User>({
      baseUrl,
      doctype: 'InvalidDoctype',
      fields: ['name', 'email'],
      cacheKey,
      staleOnError: true,
      limit: 2,
    })

    await waitUntilValueChanges(() => offlineUsers.data)
    await waitUntilValueChanges(() => offlineUsers.loading)

    expect(offlineUsers.error).toBeTruthy()
    expect(offlineUsers.data).toStrictEqual([
      { name: 'User1', email: 'user1@example.com' },
      { name: 'User2', email: 'user2@example.com' },
    ])
  })

  it('caches rows as the server sent them and transforms them once on read', async () => {
    // Each row carries a JSON string that `transform` parses. Parsing it a
    // second time throws, so the cache must never hand `transform` a row it
    // has already transformed.
    server.use(
      http.get(url('/api/v2/document/Activity'), ({ request }) => {
        let start = Number(new URL(request.url).searchParams.get('start'))
        return HttpResponse.json({
          data: [start + 1, start + 2].map((n) => ({
            name: `A${n}`,
            data: JSON.stringify({ n }),
          })),
        })
      }),
    )

    interface Activity {
      name: string
      data: string | { n: number }
    }
    const options = {
      baseUrl,
      doctype: 'Activity',
      cacheKey: 'parsed-activities',
      limit: 2,
      immediate: false,
      transform: (rows: Activity[]) =>
        rows.map((row) => ({ ...row, data: JSON.parse(row.data as string) })),
    }
    const expected = [1, 2, 3, 4].map((n) => ({ name: `A${n}`, data: { n } }))

    const activities = useList<Activity>(options)
    await activities.fetch()

    // A reload shows the cached rows while it is in flight.
    const reloading = activities.reload()
    expect(activities.data).toStrictEqual(expected.slice(0, 2))
    await reloading

    activities.next()
    await waitUntilValueChanges(() => activities.data)
    expect(activities.data).toStrictEqual(expected)

    // A second list with the same key starts from the cache, both pages.
    const reopened = useList<Activity>(options)
    await vi.waitFor(() => expect(reopened.data).toStrictEqual(expected))
  })
})

describe('useList after next()', () => {
  interface Ticket {
    name: string
    status: string
  }
  let tickets: Ticket[]
  let requests: string[]

  beforeEach(() => {
    tickets = [1, 2, 3, 4, 5, 6].map((n) => ({
      name: `T${n}`,
      status: n % 2 ? 'Open' : 'Closed',
    }))
    requests = []
    server.use(
      http.get(url('/api/v2/document/Ticket'), ({ request }) => {
        const params = new URL(request.url).searchParams
        const start = Number(params.get('start'))
        const limit = Number(params.get('limit'))
        const filters = JSON.parse(params.get('filters') ?? '{}')
        requests.push(`${start}+${limit}`)
        const rows = tickets.filter(
          (row) => !filters.status || row.status === filters.status,
        )
        return HttpResponse.json({
          data: rows.slice(start, start + limit),
          has_next_page: rows.length > start + limit,
        })
      }),
      http.put(
        url('/api/v2/document/Ticket/:name'),
        async ({ params, request }) => {
          const row = tickets.find((row) => row.name === params.name)!
          Object.assign(row, await request.json())
          return HttpResponse.json({ data: row })
        },
      ),
      http.delete(url('/api/v2/document/Ticket/:name'), ({ params }) => {
        tickets = tickets.filter((row) => row.name !== params.name)
        return HttpResponse.json({ data: 'ok' })
      }),
    )
  })

  const names = (list: { data: Ticket[] | null }) =>
    list.data?.map((row) => row.name)

  const loadTwoPages = async (options = {}) => {
    const list = useList<Ticket>({
      baseUrl,
      doctype: 'Ticket',
      fields: ['name', 'status'],
      limit: 2,
      immediate: false,
      ...options,
    })
    await list.fetch()
    list.next()
    await vi.waitFor(() =>
      expect(names(list)).toStrictEqual(['T1', 'T2', 'T3', 'T4']),
    )
    // Only the new page was fetched.
    expect(requests).toStrictEqual(['0+2', '2+2'])
    return list
  }

  it('reload() fetches the loaded pages again and adds no row twice', async () => {
    const list = await loadTwoPages()
    tickets.unshift({ name: 'T0', status: 'Open' })
    await list.reload()

    expect(names(list)).toStrictEqual(['T0', 'T1', 'T2', 'T3'])
    expect(requests.at(-1)).toBe('0+4')
    expect(list.start).toBe(2)
    expect(list.hasNextPage).toBe(true)

    // The next page still continues from there.
    list.next()
    await vi.waitFor(() =>
      expect(names(list)).toStrictEqual(['T0', 'T1', 'T2', 'T3', 'T4', 'T5']),
    )
    expect(requests.at(-1)).toBe('4+2')
  })

  it('a saved or deleted row does not repeat the last page', async () => {
    const list = await loadTwoPages()
    await list.setValue.submit({ name: 'T1', status: 'Closed' })
    await vi.waitFor(() => expect(list.loading).toBe(false))
    expect(names(list)).toStrictEqual(['T1', 'T2', 'T3', 'T4'])

    await list.delete.submit({ name: 'T2' })
    await vi.waitFor(() => expect(list.loading).toBe(false))
    expect(names(list)).toStrictEqual(['T1', 'T3', 'T4', 'T5'])
  })

  it('a new filter replaces the rows of the old one', async () => {
    const status = ref<string | undefined>()
    const list = await loadTwoPages({ filters: { status } })
    status.value = 'Closed'
    await vi.waitFor(() =>
      expect(names(list)).toStrictEqual(['T2', 'T4', 'T6']),
    )
    expect(requests).toStrictEqual(['0+2', '2+2', '0+4'])
    expect(list.hasNextPage).toBe(false)
  })

  it('previous() drops the last page', async () => {
    const list = await loadTwoPages()
    list.next()
    await vi.waitFor(() => expect(list.data).toHaveLength(6))
    list.previous()
    await vi.waitFor(() =>
      expect(names(list)).toStrictEqual(['T1', 'T2', 'T3', 'T4']),
    )
  })
})

describe('useList transform', () => {
  interface Activity {
    name: string
    title: string
    data: string | { n: number }
  }

  // Two rows per page. Each carries a JSON string for `transform` to parse.
  beforeEach(() => {
    server.use(
      http.get(url('/api/v2/document/Activity'), ({ request }) => {
        let start = Number(new URL(request.url).searchParams.get('start'))
        return HttpResponse.json({
          data: [start + 1, start + 2].map((n) => ({
            name: `A${n}`,
            title: `Activity ${n}`,
            data: JSON.stringify({ n }),
          })),
        })
      }),
    )
  })

  const activities = (
    cacheKey: string,
    transform: (rows: Activity[]) => Activity[],
  ) =>
    useList<Activity>({
      baseUrl,
      doctype: 'Activity',
      cacheKey,
      limit: 2,
      immediate: false,
      transform,
    })

  const parseData = (rows: Activity[]) =>
    rows.map((row) => ({ ...row, data: JSON.parse(row.data as string) }))

  const names = (rows: Activity[] | null) => rows?.map((row) => row.name)

  it('runs on the whole list, the same fresh and cached', async () => {
    const reverse = (rows: Activity[]) => [...rows].reverse()

    const list = activities('reversed-activities', reverse)
    await list.fetch()
    list.next()
    await waitUntilValueChanges(() => list.data)
    expect(names(list.data)).toStrictEqual(['A4', 'A3', 'A2', 'A1'])

    const reopened = activities('reversed-activities', reverse)
    await vi.waitFor(() =>
      expect(names(reopened.data)).toStrictEqual(['A4', 'A3', 'A2', 'A1']),
    )
  })

  it('keeps row changes when a later page writes the cache', async () => {
    const list = activities('changed-activities', parseData)
    await list.fetch()
    list.removeRow('A1')
    list.updateRow({ name: 'A2', title: 'Renamed' })

    list.next()
    await vi.waitFor(() =>
      expect(names(list.data)).toStrictEqual(['A2', 'A3', 'A4']),
    )

    const reopened = activities('changed-activities', parseData)
    await vi.waitFor(() =>
      expect(reopened.data).toStrictEqual([
        { name: 'A2', title: 'Renamed', data: { n: 2 } },
        { name: 'A3', title: 'Activity 3', data: { n: 3 } },
        { name: 'A4', title: 'Activity 4', data: { n: 4 } },
      ]),
    )
  })

  it('saves row changes to the cache without a later page', async () => {
    const list = activities('saved-activities', parseData)
    await list.fetch()
    list.updateRow({ name: 'A1', title: 'Renamed' })
    list.removeRow('A2')

    const reopened = activities('saved-activities', parseData)
    await vi.waitFor(() =>
      expect(reopened.data).toStrictEqual([
        { name: 'A1', title: 'Renamed', data: { n: 1 } },
      ]),
    )
  })

  it('runs again on a row that updateRow changed', async () => {
    const list = activities('updated-activities', parseData)
    await list.fetch()

    // The update comes in the shape the server sends, a JSON string.
    list.updateRow({ name: 'A1', data: JSON.stringify({ n: 10 }) })

    expect(list.data?.[0]).toStrictEqual({
      name: 'A1',
      title: 'Activity 1',
      data: { n: 10 },
    })
  })

  it('does not run again for an update that changes nothing', async () => {
    const transform = vi.fn(parseData)
    const list = activities('unchanged-activities', transform)
    await list.fetch()
    transform.mockClear()

    list.updateRow({ name: 'A1', title: 'Activity 1' })

    expect(transform).not.toHaveBeenCalled()
  })
})

describe('useList per user', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const cachedList = (cacheKey: string) =>
    useList<{ name: string; email: string }>({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      cacheKey,
      limit: 2,
      immediate: false,
    })

  it('rows one user cached are not read by another user or a guest', async () => {
    signInAs('alice@example.com')
    const alices = useList({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      cacheKey: 'per-user-users',
      limit: 2,
    })
    await waitUntilValueChanges(() => alices.data)
    expect(alices.data).toHaveLength(2)

    signInAs('bob@example.com')
    const bobs = cachedList('per-user-users')
    signInAs('Guest')
    const guests = cachedList('per-user-users')
    signInAs(null)
    const noSession = cachedList('per-user-users')
    signInAs('alice@example.com')
    const alicesAgain = cachedList('per-user-users')

    await waitUntilValueChanges(() => alicesAgain.data)
    expect(alicesAgain.data).toStrictEqual(alices.data)
    expect(bobs.data).toBe(null)
    expect(guests.data).toBe(null)
    expect(noSession.data).toBe(null)
  })

  it('saves rows under the user who signs in after the list is created', async () => {
    signInAs(null)
    const users = useList({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      cacheKey: 'late-sign-in',
      limit: 2,
      immediate: false,
    })

    signInAs('alice@example.com')
    users.fetch()
    await waitUntilValueChanges(() => users.data)

    expect(
      await idbStore.get(
        'ns:alice%40example.com:["useList:v2","late-sign-in"]',
      ),
    ).toStrictEqual(users.data)
    expect(await idbStore.get('["useList:v2","late-sign-in"]')).toBe(null)
  })

  it.each([
    ['no session', null],
    ['a guest', 'Guest'],
  ])('with %s, rows keep the un-namespaced key', async (_, user) => {
    signInAs(user)
    const users = useList({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      cacheKey: ['plain-users', String(user)],
      limit: 2,
    })
    await waitUntilValueChanges(() => users.data)
    expect(
      await idbStore.get(`["useList:v2","plain-users","${user}"]`),
    ).toStrictEqual(users.data)
  })
})

describe('useList concurrency', () => {
  interface User {
    name: string
    email: string
  }

  const list = () =>
    useList<User>({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      immediate: false,
      refetch: false,
      limit: 2,
    })

  it('deletes two rows at once and gives each its own response', async () => {
    const users = list()

    const [slow, quick] = await Promise.all([
      users.delete.submit({ name: 'slow-user' }),
      users.delete.submit({ name: 'quick-user' }),
    ])

    expect(slow).toBe('deleted slow-user')
    expect(quick).toBe('deleted quick-user')
    expect(users.delete.error).toBe(null)
    expect(users.delete.loading).toBe(false)
  })

  it('reports delete isLoading per row', async () => {
    const users = list()

    const slow = users.delete.submit({ name: 'slow-user' })
    const quick = users.delete.submit({ name: 'quick-user' })

    expect(users.delete.isLoading('slow-user')).toBe(true)
    expect(users.delete.isLoading('quick-user')).toBe(true)

    await quick
    expect(users.delete.isLoading('quick-user')).toBe(false)
    expect(users.delete.isLoading('slow-user')).toBe(true)

    await slow
    expect(users.delete.loading).toBe(false)
  })

  it('saves two rows at once without crossing responses', async () => {
    const users = list()

    const [slow, quick] = await Promise.all([
      users.setValue.submit({ name: 'slow-user', email: 'slow@example.com' }),
      users.setValue.submit({ name: 'quick-user', email: 'quick@example.com' }),
    ])

    expect(slow).toMatchObject({
      name: 'slow-user',
      email: 'slow@example.com',
    })
    expect(quick).toMatchObject({
      name: 'quick-user',
      email: 'quick@example.com',
    })
    expect(users.setValue.error).toBe(null)
  })

  it('inserts two rows at once and honours baseUrl', async () => {
    const users = list()
    const fetchSpy = vi.spyOn(global, 'fetch')

    const [slow, quick] = await Promise.all([
      users.insert.submit({ name: 'slow-user', email: 'slow@example.com' }),
      users.insert.submit({ name: 'quick-user', email: 'quick@example.com' }),
    ])

    expect(slow).toMatchObject({ name: 'slow-user' })
    expect(quick).toMatchObject({ name: 'quick-user' })
    expect(fetchSpy).toHaveBeenCalledWith(
      `${baseUrl}/api/v2/document/User`,
      expect.objectContaining({ method: 'POST' }),
    )

    fetchSpy.mockRestore()
  })

  it('reports insert isLoading while an insert is in flight', async () => {
    const users = list()

    expect(users.insert.isLoading()).toBe(false)

    const done = users.insert.submit({ name: 'slow-user' })
    expect(users.insert.isLoading()).toBe(true)

    await done
    expect(users.insert.isLoading()).toBe(false)
  })

  it('rejects a failed delete and leaves the row in the list', async () => {
    const users = useList<User>({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      immediate: false,
      refetch: false,
      limit: 2,
    })
    await users.fetch()

    await expect(users.delete.submit({ name: 'User1' })).resolves.toBe(
      'deleted User1',
    )
    expect(users.data).toHaveLength(1)

    await expect(users.delete.submit({ name: 'quick-fail' })).rejects.toThrow(
      'delete quick-fail failed',
    )
    expect(users.delete.error?.message).toContain('delete quick-fail failed')
    expect(users.data).toHaveLength(1)
  })

  it('keeps the newest response in setValue data when an older submit answers last', async () => {
    const users = list()

    await Promise.all([
      users.setValue.submit({ name: 'slow-user', email: 'slow@example.com' }),
      users.setValue.submit({ name: 'quick-user', email: 'quick@example.com' }),
    ])

    expect(users.setValue.data).toMatchObject({ name: 'quick-user' })
    expect(users.setValue.error).toBe(null)
  })

  it('leaves error and onError alone when a newer reload aborts an older one', async () => {
    const onError = vi.fn()
    const users = useList<User>({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      immediate: false,
      refetch: false,
      onError,
    })

    await Promise.all([users.reload(), users.reload()])

    expect(users.data).toHaveLength(20)
    expect(users.error).toBe(null)
    expect(onError).not.toHaveBeenCalled()
  })

  it('reports the failure of the newest reload when it supersedes an older one', async () => {
    // Every list request fails. The second reload aborts the first, so the
    // list must report the second request's server error exactly once, and
    // never the first request's abort.
    server.use(
      http.get(url('/api/v2/document/User'), () => {
        return HttpResponse.json(
          {
            errors: [
              {
                title: 'Server Error',
                message: 'newest reload failed',
                type: 'ValidationError',
                indicator: 'red',
              },
            ],
          },
          { status: 500 },
        )
      }),
    )
    const onError = vi.fn()
    const users = useList<User>({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      immediate: false,
      refetch: false,
      onError,
    })

    await Promise.all([users.reload(), users.reload()])

    expect(users.error?.message).toContain('newest reload failed')
    expect(onError).toHaveBeenCalledOnce()
    expect(onError).toHaveBeenCalledWith(users.error)
  })

  it('still reports a request aborted by abort()', async () => {
    const onError = vi.fn()
    const users = useList<User>({
      baseUrl,
      doctype: 'User',
      fields: ['name', 'email'],
      immediate: false,
      refetch: false,
      onError,
    })

    const reloading = users.reload()
    users.abort()
    await reloading

    expect(users.error).toBeTruthy()
    expect(onError).toHaveBeenCalledOnce()
  })
})
