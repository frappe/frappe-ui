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

  // Test 1: Badge rendering
  it('renders a badge when badge is provided', () => {
    const host = document.createElement('div')
    const app = createApp(MenuItemContent, {
      item: {
        label: 'Approve',
        badge: 'Approved',
        badgeTheme: 'green',
      },
      close: () => {},
    })

    app.mount(host)

    const suffix = host.querySelector('[data-slot="item-suffix"]')
    expect(suffix?.textContent).toContain('Approved')

    app.unmount()
  })

  // Test 2: Badge omitted
  it('does not render a suffix when badge is omitted', () => {
    const host = document.createElement('div')
    const app = createApp(MenuItemContent, {
      item: {
        label: 'Approve',
      },
      close: () => {},
    })

    app.mount(host)

    expect(host.querySelector('[data-slot="item-suffix"]')).toBeNull()

    app.unmount()
  })

  // Test 3: Custom suffix coexistence
  it('renders a badge alongside a custom suffix', () => {
    const host = document.createElement('div')
    const app = createApp(MenuItemContent, {
      item: {
        label: 'Rename',
        badge: 'New',
        badgeTheme: 'blue',
      },
      close: () => {},
      slotFns: {
        'item-suffix': () => 'F2',
      },
    })

    app.mount(host)

    const suffix = host.querySelector('[data-slot="item-suffix"]')
    expect(suffix?.textContent).toContain('New')
    expect(suffix?.textContent).toContain('F2')

    app.unmount()
  })

  // Test 4: Switch coexistence
  it('renders a badge alongside a switch', () => {
    const host = document.createElement('div')
    const app = createApp(MenuItemContent, {
      item: {
        label: 'Notifications',
        badge: 'Beta',
        badgeTheme: 'violet',
        switch: true,
        switchValue: true,
      },
      trailing: 'switch',
      close: () => {},
    })

    app.mount(host)

    const suffix = host.querySelector('[data-slot="item-suffix"]')
    expect(suffix?.textContent).toContain('Beta')
    expect(suffix?.querySelector('[data-slot="control"]')).not.toBeNull()

    app.unmount()
  })

  // Test 5: Submenu coexistence
  it('renders a badge alongside a submenu arrow', () => {
    const host = document.createElement('div')
    const app = createApp(MenuItemContent, {
      item: {
        label: 'Settings',
        badge: 'New',
        badgeTheme: 'blue',
        submenu: [{ label: 'General' }],
      },
      trailing: 'submenu',
      close: () => {},
    })

    app.mount(host)

    const suffix = host.querySelector('[data-slot="item-suffix"]')
    expect(suffix?.textContent).toContain('New')
    expect(suffix?.querySelector('.lucide-chevron-right')).not.toBeNull()

    app.unmount()
  })

  // Test 6: Default theme
  it('uses the gray theme by default', () => {
    const host = document.createElement('div')
    const app = createApp(MenuItemContent, {
      item: {
        label: 'Draft',
        badge: 'New',
      },
      close: () => {},
    })

    app.mount(host)

    const suffix = host.querySelector('[data-slot="item-suffix"]')
    const badge = suffix?.querySelector('.bg-surface-gray-2')

    expect(badge).not.toBeNull()
    expect(badge?.textContent).toBe('New')

    app.unmount()
  })

  // Test 7: Custom theme
  it('uses the specified badge theme', () => {
    const host = document.createElement('div')
    const app = createApp(MenuItemContent, {
      item: {
        label: 'Approve',
        badge: 'Approved',
        badgeTheme: 'green',
      },
      close: () => {},
    })

    app.mount(host)

    const suffix = host.querySelector('[data-slot="item-suffix"]')
    const badge = suffix?.querySelector('.bg-surface-green-2')

    expect(badge).not.toBeNull()
    expect(badge?.textContent).toBe('Approved')

    app.unmount()
  })
})
