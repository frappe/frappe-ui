/** @vitest-environment node */

import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCall } from '../data-fetching'
import { server } from '../mocks/node'
import { signInAs, url } from '../mocks/utils'
import { setConfig } from './config'
import { frappeRequest } from './frappeRequest'

const V1 = url('/api/method/app.save')
const V2 = url('/api/v2/method/app.save')

function answer(path: string, status: number, onRequest = () => {}) {
  server.use(
    http.post(path, () => {
      onRequest()
      return HttpResponse.json({ message: 'ok', data: 'ok' }, { status })
    }),
  )
}

const callV1 = (path = V1) => frappeRequest({ url: path })
const callV2 = () =>
  useCall({ url: V2, method: 'POST', immediate: false }).fetch()

describe('an expired session', () => {
  const onExpired = vi.fn()

  beforeEach(async () => {
    vi.stubGlobal('window', { location: { hostname: 'example.com' } })
    vi.spyOn(console, 'log').mockImplementation(() => {})
    onExpired.mockReset()
    setConfig('sessionExpiredHandler', onExpired)
    // The state is shared by the whole page: sign out, so no test starts with
    // the user of the one before.
    signInAs(null)
    answer(url('/api/method/logout'), 200)
    await callV1(url('/api/method/logout'))
  })

  afterEach(() => {
    setConfig('sessionExpiredHandler', undefined)
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it.each([
    ['frappeRequest', V1, 401, callV1],
    ['useCall', V2, 403, callV2],
  ])('runs the handler for %s', async (_name, path, status, run) => {
    signInAs('jane@example.com')
    // Frappe resets the cookie on the response that refuses the request.
    answer(path, status, () => signInAs('Guest'))

    // `useCall` keeps the error on itself, `frappeRequest` rejects.
    await Promise.allSettled([run()])

    expect(onExpired).toHaveBeenCalledTimes(1)
  })

  it('runs it for a logout in another tab, once for all failed requests', async () => {
    signInAs('jane@example.com')
    answer(V1, 200)
    await callV1()

    signInAs(null)
    answer(V1, 401)
    await Promise.allSettled([callV1(), callV1()])

    expect(onExpired).toHaveBeenCalledTimes(1)
  })

  it('runs it again after the user signs in again', async () => {
    for (let i = 0; i < 2; i++) {
      signInAs('jane@example.com')
      answer(V1, 401, () => signInAs('Guest'))
      await expect(callV1()).rejects.toThrow()
    }

    expect(onExpired).toHaveBeenCalledTimes(2)
  })

  it.each([
    ['a visitor who was never signed in', 'Guest', 403],
    ['a signed-in user who lacks a permission', 'jane@example.com', 403],
    ['a server error', 'jane@example.com', 500],
  ])('does not run it for %s', async (_name, user, status) => {
    signInAs(user)
    answer(V1, status)

    await expect(callV1()).rejects.toThrow()

    expect(onExpired).not.toHaveBeenCalled()
  })

  it('does not run it after a logout in this page', async () => {
    signInAs('jane@example.com')
    answer(url('/api/method/logout'), 200, () => signInAs(null))
    await callV1(url('/api/method/logout'))

    answer(V1, 403)
    await expect(callV1()).rejects.toThrow()

    expect(onExpired).not.toHaveBeenCalled()
  })

  it('opens the login page by default, with the way back', async () => {
    setConfig('sessionExpiredHandler', undefined)
    const location = {
      hostname: 'example.com',
      pathname: '/crm/leads',
      search: '?view=1&page=2',
      hash: '#notes',
      href: '',
    }
    vi.stubGlobal('window', { location })
    signInAs('jane@example.com')
    answer(V1, 401, () => signInAs('Guest'))

    await expect(callV1()).rejects.toThrow()

    expect(location.href).toBe(
      '/login?redirect-to=%2Fcrm%2Fleads%3Fview%3D1%26page%3D2%23notes',
    )
  })
})
