/**
 * @vitest-environment jsdom
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, nextTick, ref, type App } from 'vue'
import {
  createRouter,
  createWebHistory,
  type Router,
  type RouterHistory,
} from 'vue-router'
import { useDismissOnBack } from './useDismissOnBack'

/**
 * jsdom runs real session history: `pushState`, `replaceState` and an async
 * `popstate` on `history.go`. So these specs press Back with `history.back()`
 * and read the entries the composable left behind.
 */

const apps: App[] = []
const routerHistories: RouterHistory[] = []

afterEach(async () => {
  vi.restoreAllMocks()
  apps.splice(0).forEach((app) => app.unmount())
  routerHistories.splice(0).forEach((routerHistory) => routerHistory.destroy())
  await settle()
})

/** Waits out jsdom's async history traversal and the composable's timers. */
async function settle() {
  for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, 10))
}

async function pressBack() {
  history.back()
  await settle()
}

const overlayIds = () => history.state?.frappeUIOverlays ?? []

interface OverlayOptions {
  /** `dismiss` leaves the overlay open, like a "Discard changes?" confirm. */
  refuse?: boolean
  router?: Router
}

function mountOverlay({ refuse = false, router }: OverlayOptions = {}) {
  const open = ref(false)
  const dismissed = ref(0)
  const Overlay = defineComponent({
    setup() {
      useDismissOnBack(open, () => {
        dismissed.value++
        if (!refuse) open.value = false
      })
      return () => null
    },
  })
  const app = createApp(Overlay)
  if (router) app.use(router)
  app.mount(document.createElement('div'))
  apps.push(app)
  return { open, dismissed, app }
}

async function openOverlay(options?: OverlayOptions) {
  const overlay = mountOverlay(options)
  overlay.open.value = true
  await nextTick()
  return overlay
}

describe('useDismissOnBack', () => {
  it('pushes one entry on the same URL and keeps the existing state', async () => {
    history.replaceState({ routerPosition: 7 }, '')
    const href = location.href
    const length = history.length

    await openOverlay()

    expect(history.length).toBe(length + 1)
    expect(location.href).toBe(href)
    expect(history.state.routerPosition).toBe(7)
    expect(overlayIds()).toHaveLength(1)
  })

  it('pushes nothing for an overlay that stays closed', async () => {
    const length = history.length
    mountOverlay()
    await nextTick()
    expect(history.length).toBe(length)
  })

  it('closes the overlay on Back', async () => {
    const { open, dismissed } = await openOverlay()

    await pressBack()

    expect(open.value).toBe(false)
    expect(dismissed.value).toBe(1)
    expect(overlayIds()).toEqual([])
  })

  it('closes stacked overlays one per Back, top first', async () => {
    const bottom = await openOverlay()
    const top = await openOverlay()
    expect(overlayIds()).toHaveLength(2)

    await pressBack()
    expect(top.open.value).toBe(false)
    expect(bottom.open.value).toBe(true)
    expect(overlayIds()).toHaveLength(1)

    await pressBack()
    expect(bottom.open.value).toBe(false)
    expect(overlayIds()).toEqual([])
  })

  it('removes its entry when closed another way', async () => {
    const before = history.state
    const { open, dismissed } = await openOverlay()

    open.value = false
    await settle()

    expect(dismissed.value).toBe(0)
    expect(overlayIds()).toEqual([])
    expect(history.state).toEqual(before)
  })

  it('removes its entry when unmounted while open', async () => {
    const { app } = await openOverlay()

    app.unmount()
    apps.splice(apps.indexOf(app), 1)
    await settle()

    expect(overlayIds()).toEqual([])
  })

  it('takes over the entry of an overlay that closes as it opens', async () => {
    const menu = await openOverlay()
    const dialog = mountOverlay()
    const length = history.length
    const [menuId] = overlayIds()

    menu.open.value = false
    dialog.open.value = true
    await settle()

    expect(history.length).toBe(length)
    expect(overlayIds()).toHaveLength(1)
    expect(overlayIds()[0]).not.toBe(menuId)

    await pressBack()
    expect(dialog.open.value).toBe(false)
    expect(overlayIds()).toEqual([])
  })

  it('gets its entry back when it refuses to close', async () => {
    const { open, dismissed } = await openOverlay({ refuse: true })
    const ids = overlayIds()

    await pressBack()

    expect(dismissed.value).toBe(1)
    expect(open.value).toBe(true)
    expect(overlayIds()).toEqual(ids)

    // still owns an entry: closing it now removes that entry
    open.value = false
    await settle()
    expect(overlayIds()).toEqual([])
  })

  it('keeps a confirm its dismiss opened on top of it', async () => {
    // the editor asks "Discard changes?" instead of closing
    const confirm = mountOverlay()
    const editor = ref(true)
    const Editor = defineComponent({
      setup() {
        useDismissOnBack(editor, () => (confirm.open.value = true))
        return () => null
      },
    })
    const app = createApp(Editor)
    app.mount(document.createElement('div'))
    apps.push(app)
    await settle()

    await pressBack()
    expect(editor.value).toBe(true)
    expect(confirm.open.value).toBe(true)
    expect(overlayIds()).toHaveLength(2)

    // Back cancels the confirm and leaves the editor open
    await pressBack()
    expect(confirm.open.value).toBe(false)
    expect(editor.value).toBe(true)
    expect(overlayIds()).toHaveLength(1)
  })

  it('gives an entry to an overlay that opens while an entry is being removed', async () => {
    const first = await openOverlay()
    const second = mountOverlay()

    first.open.value = false
    await nextTick()
    // the unwind has started its Back; open the next overlay before it lands
    await new Promise((r) => setTimeout(r, 1))
    second.open.value = true
    await settle()

    expect(overlayIds()).toHaveLength(1)
    await pressBack()
    expect(second.open.value).toBe(false)
    expect(second.dismissed.value).toBe(1)
  })
})

describe('useDismissOnBack with Vue Router', () => {
  const Page = { render: () => null }

  async function createTestRouter() {
    const routerHistory = createWebHistory()
    routerHistories.push(routerHistory)
    const router = createRouter({
      history: routerHistory,
      routes: [
        { path: '/', component: Page },
        { path: '/deal', component: Page },
        { path: '/contact', component: Page },
      ],
    })
    await router.push('/')
    await router.isReady()
    return router
  }

  it('keeps the entry of a navigation started by the tap that closed it', async () => {
    const router = await createTestRouter()
    // a slow guard, like a lazy page, holds the push past the close
    router.beforeEach(() => new Promise((r) => setTimeout(r, 20)))
    const { open } = await openOverlay({ router })

    open.value = false
    void router.push('/deal')
    await settle()

    expect(location.pathname).toBe('/deal')
    expect(router.currentRoute.value.path).toBe('/deal')

    // Back from the new page skips the dead overlay entry of the old one
    await pressBack()
    await settle()
    expect(location.pathname).toBe('/')
    expect(overlayIds()).toEqual([])
  })

  it('closes the overlay on Back without changing the route', async () => {
    const router = await createTestRouter()
    const { open } = await openOverlay({ router })

    await pressBack()

    expect(open.value).toBe(false)
    expect(location.pathname).toBe('/')
    expect(router.currentRoute.value.path).toBe('/')
  })

  it('drops only the ids when a router replace moved its entry to another page', async () => {
    const router = await createTestRouter()
    const { open } = await openOverlay({ router })
    await router.replace('/contact')
    const length = history.length

    open.value = false
    await settle()

    expect(location.pathname).toBe('/contact')
    expect(history.length).toBe(length)
    expect(overlayIds()).toEqual([])
  })

  it('passes a rejected navigation through unchanged', async () => {
    // vue-router logs the guard's error as well as rejecting with it
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const router = await createTestRouter()
    router.beforeEach((to) => {
      if (to.path === '/deal') throw new Error('No access')
    })
    const { open } = await openOverlay({ router })

    open.value = false
    await expect(router.push('/deal')).rejects.toThrow('No access')
    await settle()

    expect(location.pathname).toBe('/')
    expect(overlayIds()).toEqual([])
  })
})
