import { useRouter, type RouteRecordRaw } from 'vue-router'

// A recipe is a small app with its own pages. In an app these routes go in the
// app's router; the docs preview adds them to its in-memory router and opens
// the first one.
export function useRecipeRoutes(routes: RouteRecordRaw[]) {
  const router = useRouter()
  for (const route of routes) router.addRoute(route)
  router.replace(routes[0].path)
}
