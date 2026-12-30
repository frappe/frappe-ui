/**
 * @vitest-environment jsdom
 */

import { describe, expect, it } from 'vitest'
import { createApp } from 'vue'
import MenuItemContent from './MenuItemContent.vue'

describe('MenuItemContent', () => {
  it('adds title tooltip to truncated label and description', () => {
    const host = document.createElement('div')
    const app = createApp(MenuItemContent, {
      item: {
        label: 'Send for Secondary Approval',
        description: 'Requires approval from head of finance',
      },
      close: () => {},
    })
    app.mount(host)

    const labelEl = host.querySelector('.truncate:not(.text-p-sm)')
    expect(labelEl).not.toBeNull()
    expect(labelEl?.getAttribute('title')).toBe('Send for Secondary Approval')

    const descEl = host.querySelector('.truncate.text-p-sm')
    expect(descEl).not.toBeNull()
    expect(descEl?.getAttribute('title')).toBe(
      'Requires approval from head of finance',
    )

    app.unmount()
  })

  it('uses ink-gray-5 for disabled item text and icon for stronger light-mode contrast', () => {
    const host = document.createElement('div')
    const app = createApp(MenuItemContent, {
      item: {
        label: 'Disabled action',
        icon: 'lucide-trash',
        disabled: true,
      },
      close: () => {},
    })
    app.mount(host)

    const labelEl = host.querySelector('.truncate')
    expect(labelEl?.className).toContain('text-ink-gray-5')
    expect(labelEl?.className).not.toContain('text-ink-gray-4')

    const iconEl = host.querySelector('[data-slot="icon"], svg')
    if (iconEl) {
      expect(iconEl.getAttribute('class') || '').toContain('text-ink-gray-5')
      expect(iconEl.getAttribute('class') || '').not.toContain(
        'text-ink-gray-4',
      )
    }

    app.unmount()
  })
})
