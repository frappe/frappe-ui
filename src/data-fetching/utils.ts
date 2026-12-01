import { MaybeRef, toValue, MaybeRefOrGetter } from 'vue'
import { FilterMap, FilterTuple, Filters } from './useList/types'
import { idbStore } from './idbStore'

export function makeGetParams(params: Record<string, any>) {
  let url = new URLSearchParams()
  for (let key in params) {
    let value = params[key]
    if (value != null && !isEmptyObject(value)) {
      // A query string holds only strings, and `append` would turn an object
      // into `[object Object]` and an array into `a,b`. Frappe reads a
      // structured GET arg (`filters`, `fields`) as JSON, so send a plain
      // object or an array as JSON. Anything else, such as a Date, goes as is.
      url.append(
        key,
        isPlainObjectOrArray(value) ? JSON.stringify(value) : value,
      )
    }
  }
  return url.toString()
}

function isPlainObjectOrArray(value: unknown) {
  if (Array.isArray(value)) return true
  if (typeof value !== 'object' || value === null) return false
  const proto = Object.getPrototypeOf(value)
  return proto === Object.prototype || proto === null
}

export function isEmptyObject(obj: any) {
  return Object.keys(obj).length === 0 && obj.constructor === Object
}

export function parseFilters(
  _filters: MaybeRefOrGetter<Filters>,
): Filters | null {
  let filters = typeof _filters == 'function' ? _filters() : toValue(_filters)
  if (Array.isArray(filters)) {
    let parsedFilters: FilterTuple[] = []
    for (let [field, operator, value] of filters) {
      let parsed = parseFilterValue(operator, value)
      if (parsed) {
        parsedFilters.push([field, ...parsed])
      }
    }
    return parsedFilters.length ? parsedFilters : null
  }
  let parsedFilters: FilterMap = {}
  for (let key in filters) {
    let value = filters[key]
    if (Array.isArray(value)) {
      let parsed = parseFilterValue(...value)
      if (parsed) {
        parsedFilters[key] = parsed
      }
    } else {
      parsedFilters[key] = toValue(value)
    }
  }
  if (isEmptyObject(parsedFilters)) {
    return null
  }
  return parsedFilters
}

function parseFilterValue(
  operator: string,
  value: FilterTuple[2],
): [string, string | number | boolean | string[]] | null {
  operator = toValue(operator)
  let actualValue = toValue(value)
  if (operator === 'like') {
    if (typeof actualValue != 'string') {
      actualValue = String(actualValue)
    }
    if (actualValue == null || actualValue == '') {
      return null
    }
    if (!actualValue.includes('%')) {
      actualValue = `%${actualValue}%`
    }
  }
  return [operator, actualValue]
}

export function unrefObject(
  obj: Record<string, MaybeRef<string | number | boolean>>,
) {
  let newObj: Record<keyof typeof obj, any> = {}
  for (let key in obj) {
    newObj[key] = toValue(obj[key])
  }
  return newObj
}

// Part of every cache key, docs included. Bump it when what the cache stores
// changes meaning, so entries an older frappe-ui wrote are ignored instead of
// misread. v2: the cache holds responses as the server sent them, before
// `transform`, and keys are per user. A v1 entry holds transformed data, and
// was written without a user, so any visitor would read it.
export const CACHE_VERSION = 'v2'

export function normalizeCacheKey(
  cacheKey: string | Array<string | number | boolean | object> | undefined,
  prefix?: string,
) {
  if (!cacheKey) {
    return null
  }
  if (typeof cacheKey === 'string') {
    cacheKey = [cacheKey]
  }
  if (prefix) {
    cacheKey = [`${prefix}:${CACHE_VERSION}`, ...cacheKey]
  }
  return withCacheNamespace(JSON.stringify(cacheKey))
}

/**
 * Puts an IndexedDB cache key under the signed-in user, so no user reads what
 * another user cached on the same browser. The user comes from the `user_id`
 * cookie that Frappe sets on login and deletes on logout, the same way
 * `useFrappeFetch` reads `window.csrf_token` from the page. With no cookie, or
 * as `Guest`, the key comes back unchanged: a guest only sees public data, and
 * a signed-in user always has a namespace, so nothing a user cached reaches a
 * guest.
 *
 * With a user, the key becomes `ns:<user>:<key>`. The user is URI-encoded, so
 * it never holds a `:` and the first `:` after `ns:` always ends it: two users
 * cannot share a key. No un-namespaced key starts with `ns:` (list and call
 * keys start with `[`, doc keys with `doc:`), so the two formats cannot share
 * one either. A prefix stays a prefix, which the doc store's prefix scan
 * relies on.
 *
 * The cookie is read on every call, not at module load, so a store created at
 * import time still gets the user's key.
 */
export function withCacheNamespace(key: string): string {
  const user = sessionUser()
  if (!user || user === 'Guest') return key
  if (user !== purgedFor) {
    purgedFor = user
    void purgeOtherUsersCache(user)
  }
  return `ns:${encodeURIComponent(user)}:${key}`
}

let purgedFor: string | null = null
const LAST_USER_KEY = 'meta:cache-user'

/**
 * Deletes every other user's cache, so a shared browser keeps nothing of the
 * previous account. Runs on the first cached access after the signed-in user
 * changes. The last user is stored, so the key scan runs only on a switch,
 * not on every page load. Guest keys are not namespaced and stay.
 */
export async function purgeOtherUsersCache(user: string) {
  if ((await idbStore.get(LAST_USER_KEY)) === user) return
  const own = `ns:${encodeURIComponent(user)}:`
  const stale = (await idbStore.keys()).filter(
    (key) => key.startsWith('ns:') && !key.startsWith(own),
  )
  await Promise.all(stale.map((key) => idbStore.delete(key)))
  await idbStore.set(LAST_USER_KEY, user)
}

/** The `user_id` cookie, decoded. Frappe URL-encodes cookie values. */
function sessionUser(): string | null {
  if (typeof document === 'undefined') return null
  return new URLSearchParams(document.cookie.split('; ').join('&')).get(
    'user_id',
  )
}
