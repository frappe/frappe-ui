/**
 * @vitest-environment node
 */

import { setConfig } from '../utils/config'
import { server } from '../mocks/node'
import { baseUrl, url, waitUntilValueChanges } from '../mocks/utils'
import { useCall, useDoc, useList } from './index'

/** The headers of every request msw sees while `run` is in flight. */
async function recordHeaders(run: () => Promise<unknown>) {
  const seen: Headers[] = []
  const record = ({ request }: { request: Request }) => {
    seen.push(request.headers)
  }
  server.events.on('request:start', record)
  try {
    await run()
  } finally {
    server.events.removeListener('request:start', record)
  }
  return seen
}

describe('setConfig requestHeaders in the data composables', () => {
  afterEach(() => {
    setConfig('requestHeaders', undefined)
  })

  it('useCall sends an Authorization header of any scheme', async () => {
    setConfig('requestHeaders', { Authorization: 'Bearer abc123' })

    const call = useCall({ url: url('/api/v2/method/ping'), immediate: false })
    const seen = await recordHeaders(() => call.fetch())

    expect(seen).toHaveLength(1)
    expect(seen[0].get('authorization')).toBe('Bearer abc123')
    expect(call.data).toBe('pong')
  })

  it('useDoc sends the configured headers', async () => {
    setConfig('requestHeaders', { Authorization: 'token key:secret' })

    let doc: ReturnType<typeof useDoc> | undefined
    const seen = await recordHeaders(async () => {
      doc = useDoc({ baseUrl, doctype: 'User', name: 'user1' })
      await waitUntilValueChanges(() => doc!.loading, true)
      await waitUntilValueChanges(() => doc!.loading, false)
    })

    expect(seen.length).toBeGreaterThan(0)
    for (const headers of seen) {
      expect(headers.get('authorization')).toBe('token key:secret')
    }
    expect(doc!.doc).toMatchObject({ name: 'user1' })
  })

  it('useList sends the configured headers', async () => {
    setConfig('requestHeaders', { Authorization: 'Bearer list-token' })

    const users = useList({
      baseUrl,
      doctype: 'User',
      fields: ['name'],
      immediate: false,
    })
    const seen = await recordHeaders(() => users.fetch())

    expect(seen).toHaveLength(1)
    expect(seen[0].get('authorization')).toBe('Bearer list-token')
  })

  it('calls a function again for every request, so a renewed token is used', async () => {
    let token = 'first'
    setConfig('requestHeaders', () => ({ Authorization: `Bearer ${token}` }))

    const call = useCall({ url: url('/api/v2/method/ping'), immediate: false })
    const seen = await recordHeaders(async () => {
      await call.fetch()
      token = 'second'
      await call.fetch()
    })

    expect(seen.map((h) => h.get('authorization'))).toEqual([
      'Bearer first',
      'Bearer second',
    ])
  })

  it('keeps the default headers and lets the config override them', async () => {
    setConfig('requestHeaders', {
      Authorization: 'Bearer abc123',
      'X-Frappe-Site-Name': 'remote.example.com',
    })

    const call = useCall({ url: url('/api/v2/method/ping'), immediate: false })
    const seen = await recordHeaders(() => call.fetch())

    expect(seen[0].get('accept')).toBe('application/json')
    expect(seen[0].get('content-type')).toBe('application/json; charset=utf-8')
    expect(seen[0].get('x-frappe-site-name')).toBe('remote.example.com')
  })

  it('sends no Authorization header when nothing is configured', async () => {
    const call = useCall({ url: url('/api/v2/method/ping'), immediate: false })
    const seen = await recordHeaders(() => call.fetch())

    expect(seen).toHaveLength(1)
    expect(seen[0].get('authorization')).toBeNull()
  })
})
