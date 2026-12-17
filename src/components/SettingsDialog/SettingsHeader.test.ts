/**
 * @vitest-environment jsdom
 */

import { describe, expect, it } from 'vitest'
import { createApp, defineComponent, h } from 'vue'
import SettingsHeader from './SettingsHeader.vue'

describe('SettingsHeader', () => {
  it('adds bottom padding above the scroll divider so scrolled rows are not cut flush against header actions', () => {
    const host = document.createElement('div')
    const app = createApp(SettingsHeader, {
      title: 'Users',
      description: 'Manage workspace members.',
    })
    app.mount(host)

    const dividerWrapper = host.querySelector('[class*="after:bottom-0"]')
    expect(dividerWrapper).not.toBeNull()
    expect(dividerWrapper?.className).toMatch(/\bpb-\d+/)

    app.unmount()
  })

  it('keeps a custom bordered header flush with the scroll divider', () => {
    const host = document.createElement('div')
    const app = createApp(
      defineComponent({
        render: () =>
          h(SettingsHeader, null, {
            default: () => h('div', { class: 'border-b' }, 'User | Role'),
          }),
      }),
    )
    app.mount(host)

    const dividerWrapper = host.querySelector('[class*="after:bottom-0"]')
    expect(dividerWrapper).not.toBeNull()
    expect(dividerWrapper?.classList.contains('pb-4')).toBe(false)
    expect(dividerWrapper?.querySelector('.border-b')).not.toBeNull()

    app.unmount()
  })
})
