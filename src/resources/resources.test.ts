/**
 * @vitest-environment node
 */

import { createResource } from './resources'
import { url } from '../mocks/utils'

describe('createResource abort', () => {
  it('aborts an in-flight request without surfacing an error', async () => {
    const resource = createResource({
      url: url('/api/v2/method/slow'),
      auto: false,
    })

    const promise = resource.fetch()
    expect(resource.loading).toBe(true)

    resource.abort()
    await promise

    expect(resource.loading).toBe(false)
    expect(resource.data).toBe(null)
    // a deliberate abort is not a resource error
    expect(resource.error).toBe(null)
  })

  it('stays usable after an abort (controller is recreated per fetch)', async () => {
    const resource = createResource({
      url: url('/api/v2/method/slow'),
      auto: false,
    })

    // first fetch is aborted mid-flight
    const aborted = resource.fetch()
    resource.abort()
    await aborted
    expect(resource.data).toBe(null)

    // a fresh fetch must succeed — the old single-controller version would
    // reuse the already-aborted signal and reject immediately
    await resource.fetch()
    expect(resource.data).toEqual({ data: { success: true } })
    expect(resource.error).toBe(null)
  })
})

describe('createResource overlapping fetches', () => {
  // Resolves each call after the next delay in the list.
  function delayedFetcher(delays: number[]) {
    return ({ params }: any) =>
      new Promise((resolve) =>
        setTimeout(() => resolve({ txt: params.txt }), delays.shift()),
      )
  }

  it('keeps the newer result when an older fetch resolves last', async () => {
    const onSuccess = vi.fn()
    const resource = createResource({
      url: 'search',
      resourceFetcher: delayedFetcher([50, 10]),
      onSuccess,
    })

    const older = resource.fetch({ txt: 'a' })
    await resource.fetch({ txt: 'ab' })
    await older

    expect(resource.data).toEqual({ txt: 'ab' })
    expect(resource.loading).toBe(false)
    expect(onSuccess).toHaveBeenCalledTimes(1)
    expect(onSuccess).toHaveBeenCalledWith({ txt: 'ab' })
  })

  it('stays loading until the newest fetch resolves', async () => {
    const resource = createResource({
      url: 'search',
      resourceFetcher: delayedFetcher([10, 50]),
    })

    const older = resource.fetch({ txt: 'a' })
    const newer = resource.fetch({ txt: 'ab' })
    await older
    expect(resource.loading).toBe(true)

    await newer
    expect(resource.loading).toBe(false)
    expect(resource.data).toEqual({ txt: 'ab' })
  })

  it('ignores an error from an older fetch', async () => {
    const onError = vi.fn()
    let calls = 0
    const resource = createResource({
      url: 'search',
      onError,
      resourceFetcher: ({ params }: any) =>
        new Promise((resolve, reject) =>
          calls++ === 0
            ? setTimeout(() => reject(new Error('stale')), 50)
            : setTimeout(() => resolve({ txt: params.txt }), 10),
        ),
    })

    const older = resource.fetch({ txt: 'a' })
    await resource.fetch({ txt: 'ab' })
    await older

    expect(resource.data).toEqual({ txt: 'ab' })
    expect(resource.error).toBe(null)
    expect(onError).not.toHaveBeenCalled()
  })
})
