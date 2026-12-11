/**
 * @vitest-environment jsdom
 */

import { describe, expect, it } from 'vitest'
import { createApp } from 'vue'
import MobileShell from './MobileShell.vue'

describe('MobileShell', () => {
  it('allows pinch-zoom on the root shell instead of disabling all touch actions', () => {
    const host = document.createElement('div')
    const app = createApp(MobileShell)
    app.mount(host)

    const root = host.querySelector('[data-slot="mobile-shell"]')
    expect(root).not.toBeNull()
    expect(root?.className).toContain('touch-pinch-zoom')
    expect(root?.className).not.toContain('touch-none')

    app.unmount()
  })
})
