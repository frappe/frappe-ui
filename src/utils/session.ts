import { getConfig } from './config'
import { moduleSingleton } from './moduleSingleton'

// Whether this page has seen a signed-in user. An error for a visitor who was
// never signed in is an ordinary error, not an expired session.
const session = moduleSingleton('session', () => ({ signedIn: isSignedIn() }))

/** The `user_id` cookie, decoded. Frappe URL-encodes cookie values. */
export function sessionUser(): string | null {
  if (typeof document === 'undefined') return null
  return new URLSearchParams(document.cookie.split('; ').join('&')).get(
    'user_id',
  )
}

function isSignedIn(): boolean {
  const user = sessionUser()
  return Boolean(user) && user !== 'Guest'
}

/** Call before each request, so a sign-in without a page load is seen. */
export function trackSession() {
  if (isSignedIn()) session.signedIn = true
}

/**
 * Call with each response. When the server refuses it because the session
 * ended, runs the `sessionExpiredHandler` config, once per sign-in. Frappe
 * answers 401 on `/api/method` and 403 on `/api/v2`, and in both cases the
 * `user_id` cookie is `Guest` or gone. A 403 for a user who is still signed in
 * is a missing permission.
 */
export function checkSession(url: string, response: Response) {
  if (response.ok) {
    // The user signed out in this page, so the session did not expire.
    if (/\/api\/(v\d\/)?method\/logout(\?|$)/.test(url)) {
      session.signedIn = false
    }
    return
  }
  if (response.status !== 401 && response.status !== 403) return
  if (!session.signedIn || isSignedIn()) return

  session.signedIn = false
  const onExpired = getConfig('sessionExpiredHandler') ?? redirectToLogin
  onExpired()
}

function redirectToLogin() {
  const { pathname, search, hash } = window.location
  window.location.href = `/login?redirect-to=${encodeURIComponent(pathname + search + hash)}`
}
