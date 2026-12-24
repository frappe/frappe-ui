/**
 * @vitest-environment jsdom
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick } from 'vue'
import type { App } from 'vue'
import Combobox from './Combobox.vue'

// jsdom has no scrollIntoView; the open list scrolls its highlighted row into view.
Element.prototype.scrollIntoView = vi.fn()

let app: App | undefined

async function openWithTrigger(style: string) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  app = createApp({
    render: () =>
      h(
        Combobox,
        { open: true, options: ['A very long option label'] },
        { trigger: () => h('button', { style }, 'Pick') },
      ),
  })
  app.mount(host)
  await nextTick()
  await nextTick()
  return document.querySelector<HTMLElement>('[data-slot="content"]')!
}

describe('Combobox --menu-max-width', () => {
  afterEach(() => {
    app?.unmount()
    document.body.innerHTML = ''
  })

  it('copies the value set on the trigger onto the portaled list', async () => {
    const content = await openWithTrigger('--menu-max-width: 18rem')
    expect(content.style.getPropertyValue('--menu-max-width')).toBe('18rem')
    expect(content.className).toContain('max-w-[var(--menu-max-width,none)]')
  })

  it('leaves the list to grow when nothing sets it', async () => {
    const content = await openWithTrigger('')
    expect(content.style.getPropertyValue('--menu-max-width')).toBe('')
  })
})
