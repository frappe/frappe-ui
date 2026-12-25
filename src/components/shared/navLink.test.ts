/**
 * @vitest-environment jsdom
 */

import { describe, expect, it } from 'vitest'
import { createApp, defineComponent, h, type Component } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import type { RouteDestination } from './route'
import MobileNavItem from '../MobileNav/MobileNavItem.vue'
import SidebarItem from '../Sidebar/SidebarItem.vue'
import SidebarRailItem from '../SidebarRail/SidebarRailItem.vue'

const Page = defineComponent({ render: () => h('div') })

// Mounts one item per route on `at`, and reads which ones count as the page
// we are on.
async function currentItems(
  item: Component,
  slot: string,
  at: string,
  routes: RouteDestination[],
) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/spaces/:space', name: 'Space', component: Page },
      { path: '/inbox/:id?', name: 'Inbox', component: Page },
      { path: '/files/:parts*', name: 'Files', component: Page },
    ],
  })
  await router.push(at)
  await router.isReady()

  const host = document.createElement('div')
  const app = createApp({
    render: () =>
      routes.map((route, i) =>
        h(item, { label: `Item ${i}`, icon: 'lucide-folder', route }),
      ),
  })
  app.use(router)
  app.mount(host)
  const current = '[aria-current="page"]'
  const isCurrent = Array.from(
    host.querySelectorAll(`[data-slot="${slot}"]`),
  ).map(
    // SidebarItem puts aria-current on the link inside its wrapper.
    (el) => el.matches(current) || el.querySelector(current) !== null,
  )
  app.unmount()
  return isCurrent
}

const items = [
  { name: 'MobileNavItem', item: MobileNavItem, slot: 'mobile-nav-item' },
  { name: 'SidebarItem', item: SidebarItem, slot: 'sidebar-item' },
  { name: 'SidebarRailItem', item: SidebarRailItem, slot: 'sidebar-rail-item' },
]

describe.each(items)('$name current page', ({ item, slot }) => {
  it('lights only the item whose params match the page', async () => {
    const current = await currentItems(item, slot, '/spaces/engineering', [
      { name: 'Space', params: { space: 'design' } },
      { name: 'Space', params: { space: 'engineering' } },
      '/spaces/sales',
    ])
    expect(current).toEqual([false, true, false])
  })

  it('treats a missing optional param as the page without it', async () => {
    expect(
      await currentItems(item, slot, '/inbox', [{ name: 'Inbox' }]),
    ).toEqual([true])
    expect(
      await currentItems(item, slot, '/inbox/42', [{ name: 'Inbox' }]),
    ).toEqual([false])
    expect(
      await currentItems(item, slot, '/files', [{ name: 'Files' }]),
    ).toEqual([true])
  })

  it('compares repeated params one segment at a time', async () => {
    const current = await currentItems(item, slot, '/files/a%2Cb/c', [
      { name: 'Files', params: { parts: ['a', 'b,c'] } },
      { name: 'Files', params: { parts: ['a,b', 'c'] } },
    ])
    expect(current).toEqual([false, true])
  })
})
