/**
 * @vitest-environment jsdom
 */

import { describe, expect, it } from 'vitest'
import { createApp, defineComponent, h } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import MobileNavItem from './MobileNavItem.vue'

describe('MobileNavItem', () => {
  it('distinguishes routes sharing a name with different params', async () => {
    const Dummy = defineComponent({ render: () => h('div') })
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/list/:doctype', name: 'ListView', component: Dummy }],
    })

    await router.push('/list/PurchaseInvoice')
    await router.isReady()

    const host = document.createElement('div')
    const Root = defineComponent({
      setup() {
        return () =>
          h('nav', [
            h(MobileNavItem, {
              label: 'Sales',
              icon: 'lucide-file-text',
              route: '/list/SalesInvoice',
            }),
            h(MobileNavItem, {
              label: 'Purchases',
              icon: 'lucide-shopping-bag',
              route: '/list/PurchaseInvoice',
            }),
          ])
      },
    })

    const app = createApp(Root)
    app.use(router)
    app.mount(host)

    const items = host.querySelectorAll('[data-slot="mobile-nav-item"]')
    expect(items).toHaveLength(2)

    const sales = items[0]
    const purchases = items[1]

    expect(sales.tagName).toBe('A')
    expect(sales.getAttribute('aria-current')).toBeNull()

    expect(purchases.tagName).toBe('BUTTON')
    expect(purchases.getAttribute('aria-current')).toBe('page')

    app.unmount()
  })
})
