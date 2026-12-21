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
    expect(await resource.fetch({ txt: 'ab' })).toEqual({ txt: 'ab' })
    // Each call still resolves with its own response and runs onSuccess.
    expect(await older).toEqual({ txt: 'a' })

    expect(resource.data).toEqual({ txt: 'ab' })
    expect(resource.loading).toBe(false)
    expect(onSuccess.mock.calls).toEqual([[{ txt: 'ab' }], [{ txt: 'a' }]])
  })

  it('orders calls by when they were made, not when validation ended', async () => {
    const resource = createResource({
      url: 'search',
      resourceFetcher: delayedFetcher([5, 5]),
      validate: ({ txt }: any) =>
        new Promise((resolve) => setTimeout(resolve, txt === 'a' ? 40 : 1)),
    })

    const older = resource.fetch({ txt: 'a' })
    await resource.fetch({ txt: 'ab' })
    await older
    expect(resource.data).toEqual({ txt: 'ab' })
  })

  it('shows every answer when they arrive in order', async () => {
    const resource = createResource({
      url: 'search',
      resourceFetcher: delayedFetcher([10, 30]),
    })

    const older = resource.fetch({ txt: 'a' })
    const newer = resource.fetch({ txt: 'ab' })
    expect(await older).toEqual({ txt: 'a' })
    // The older answer shows until the newer one arrives.
    expect(resource.data).toEqual({ txt: 'a' })

    expect(await newer).toEqual({ txt: 'ab' })
    expect(resource.data).toEqual({ txt: 'ab' })
  })

  it('keeps an earlier answer when the newest fetch fails after it', async () => {
    let calls = 0
    const resource = createResource({
      url: 'search',
      resourceFetcher: () =>
        new Promise((resolve, reject) =>
          calls++ === 0
            ? setTimeout(() => resolve('older'), 10)
            : setTimeout(() => reject(new Error('newest failed')), 30),
        ),
    })

    const older = resource.fetch()
    const newer = resource.fetch()
    await older
    expect(resource.data).toBe('older')
    await expect(newer).rejects.toThrow('newest failed')
    expect(resource.error).toMatchObject({ message: 'newest failed' })
  })

  it('reports an older failed submit without overwriting the newer state', async () => {
    const onError = vi.fn()
    let calls = 0
    const resource = createResource({
      url: 'save',
      onError,
      resourceFetcher: ({ params }: any) =>
        new Promise((resolve, reject) =>
          calls++ === 0
            ? setTimeout(() => reject(new Error('first save failed')), 50)
            : setTimeout(() => resolve({ txt: params.txt }), 10),
        ),
    })

    const first = resource.submit({ txt: 'a' })
    await resource.submit({ txt: 'ab' })
    await expect(first).rejects.toThrow('first save failed')

    expect(onError).toHaveBeenCalledTimes(1)
    expect(onError.mock.calls[0][0].message).toBe('first save failed')
    expect(resource.data).toEqual({ txt: 'ab' })
    expect(resource.error).toBe(null)
    expect(resource.loading).toBe(false)
  })
})
