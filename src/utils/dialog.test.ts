/**
 * @vitest-environment jsdom
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, type App } from 'vue'
import Dialogs from '../components/Dialogs.vue'
import { dialog } from './dialog'

const apps: App[] = []

afterEach(() => {
  apps.splice(0).forEach((app) => app.unmount())
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

async function settle() {
  for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, 10))
}

function mountDialogs() {
  // jsdom has no `matchMedia`; a desktop-sized screen matches no breakpoint
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }))
  const app = createApp(Dialogs)
  app.mount(document.body.appendChild(document.createElement('div')))
  apps.push(app)
}

describe('dialog message', () => {
  const message = () => h('span', ['Delete ', h('b', 'INV-001'), '?'])
  const bold = () =>
    Array.from(document.body.querySelectorAll('b'), (b) => b.textContent)

  it('renders a VNode message in confirm', async () => {
    mountDialogs()
    dialog.confirm({ title: 'Delete', message: message() })
    await settle()
    expect(bold()).toEqual(['INV-001'])
  })

  it('renders a VNode message in prompt', async () => {
    mountDialogs()
    dialog.prompt({
      title: 'Rename',
      message: message(),
      fields: [],
      onConfirm: () => {},
    })
    await settle()
    expect(bold()).toEqual(['INV-001'])
  })
})
