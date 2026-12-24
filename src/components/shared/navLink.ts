import { computed, getCurrentInstance } from 'vue'
import { RouterLink } from 'vue-router'
import type { RouteLocationNormalizedLoaded } from 'vue-router'
import { safeHref } from '../../utils/url-safety'
import type { RouteDestination } from './route'

type Place = Pick<RouteLocationNormalizedLoaded, 'matched' | 'params'>

interface NavLinkProps {
  route?: RouteDestination
  href?: string
}

/**
 * The link half of a nav item: which element to render, the attributes it
 * takes, and whether its route is the page we are on. Every href passes
 * through `safeHref` here, so a nav item cannot render an unchecked one.
 */
export function useNavLink(props: NavLinkProps) {
  // Read the router/route off global properties instead of useRouter()/useRoute()
  // so the item works — without warnings or crashes — when mounted outside a
  // vue-router app (docs, tests, embedded use). vue-router installs $router/$route
  // here; the $route getter stays reactive when read inside a computed.
  const globals = getCurrentInstance()?.appContext.config.globalProperties
  const hasRouter = computed(() => Boolean(globals?.$router))

  // With a router, render RouterLink; without one, degrade to a plain <a>. It
  // gets an href only when `route` is a string: a route object has no URL
  // without a router to resolve it.
  const linkComponent = computed(() =>
    props.route && hasRouter.value ? RouterLink : 'a',
  )
  const linkAttrs = computed(() =>
    props.route
      ? hasRouter.value
        ? { to: props.route }
        : { href: safeHref(props.route) }
      : { href: safeHref(props.href) },
  )

  // Is `route` the page we are on? It is when both land on the same route with
  // the same params. The query and a trailing slash do not count. Comparing
  // route names alone made every list page current on any other list page.
  const isCurrent = computed(() => {
    const router = globals?.$router
    const current = globals?.$route
    if (!props.route || !router || !current) return false
    return isSameRoute(router.resolve(props.route), current)
  })

  return { linkComponent, linkAttrs, isCurrent }
}

function isSameRoute(a: Place, b: Place): boolean {
  // An alias leads to the route it is an alias of.
  const record = (location: Place) => {
    const last = location.matched.at(-1)
    return last?.aliasOf ?? last
  }
  if (!record(a) || record(a) !== record(b)) return false
  const keys = new Set([...Object.keys(a.params), ...Object.keys(b.params)])
  return [...keys].every((key) => {
    const x = segments(a.params[key])
    const y = segments(b.params[key])
    return x.length === y.length && x.every((segment, i) => segment === y[i])
  })
}

// A param as its list of path segments. An optional param left out of the link
// reads as '' on the page itself, so missing, '' and [] are all no segments.
// vue-router's own exact match misses this.
function segments(value: string | string[] | undefined): string[] {
  return value === undefined || value === '' ? [] : [value].flat()
}
