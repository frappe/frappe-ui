/**
 * @vitest-environment jsdom
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref, type App } from 'vue'
import BottomSheet from '../components/BottomSheet/BottomSheet.vue'
import Dialog from '../components/Dialog/Dialog.vue'
import Dialogs from '../components/Dialogs.vue'
import { dialog } from '../utils/dialog'

/**
 * Back on the overlays that call `useDismissOnBack` themselves.
 * `useDismissOnBack.test.ts` covers the history bookkeeping.
 */

const apps: App[] = []

afterEach(async () => {
  apps.splice(0).forEach((app) => app.unmount())
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
  await settle()
})

async function settle() {
  for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, 10))
}

async function pressBack() {
  history.back()
  await settle()
}

const overlayIds = () => history.state?.frappeUIOverlays ?? []

/**
 * jsdom has no `matchMedia`; answer the `sm` breakpoint query as a screen of
 * this width would. `resize` moves it and fires the change listeners.
 */
function stubViewport(width: number) {
  const listeners: ((event: { matches: boolean }) => void)[] = []
  const matches = (query: string) =>
    width <= Number(/max-width:\s*([\d.]+)px/.exec(query)?.[1])
  let lastQuery = ''
  vi.stubGlobal('matchMedia', (query: string) => {
    lastQuery = query
    return {
      get matches() {
        return matches(query)
      },
      media: query,
      addEventListener: (_: string, listener: (typeof listeners)[0]) =>
        listeners.push(listener),
      removeEventListener() {},
    }
  })
  return {
    resize(newWidth: number) {
      width = newWidth
      listeners.forEach((listener) => listener({ matches: matches(lastQuery) }))
    },
  }
}

async function mountOverlay(
  component: typeof BottomSheet | typeof Dialog,
  props: Record<string, unknown> = {},
) {
  const open = ref(false)
  const app = createApp({
    render: () =>
      h(component, {
        open: open.value,
        'onUpdate:open': (value: boolean) => (open.value = value),
        title: 'Move to space',
        ...props,
      }),
  })
  const host = document.createElement('div')
  document.body.appendChild(host)
  app.mount(host)
  apps.push(app)
  open.value = true
  await settle()
  return open
}

describe('BottomSheet on Back', () => {
  it('closes', async () => {
    const open = await mountOverlay(BottomSheet)
    expect(overlayIds()).toHaveLength(1)

    await pressBack()

    expect(open.value).toBe(false)
    expect(overlayIds()).toEqual([])
  })

  it('stays open and keeps its entry when not dismissible', async () => {
    const open = await mountOverlay(BottomSheet, { dismissible: false })

    await pressBack()

    expect(open.value).toBe(true)
    expect(overlayIds()).toHaveLength(1)
  })

  it('removes its entry when closed another way', async () => {
    const open = await mountOverlay(BottomSheet)

    open.value = false
    await settle()

    expect(overlayIds()).toEqual([])
  })
})

describe('Dialog on Back', () => {
  it('closes on a phone', async () => {
    stubViewport(390)
    const open = await mountOverlay(Dialog)
    expect(overlayIds()).toHaveLength(1)

    await pressBack()

    expect(open.value).toBe(false)
    expect(overlayIds()).toEqual([])
  })

  it('stays open on a phone when not dismissible', async () => {
    stubViewport(390)
    const open = await mountOverlay(Dialog, { dismissible: false })

    await pressBack()

    expect(open.value).toBe(true)
    expect(overlayIds()).toHaveLength(1)
  })

  it('pushes no entry on a desktop', async () => {
    stubViewport(1280)
    const length = history.length

    await mountOverlay(Dialog)

    expect(history.length).toBe(length)
    expect(overlayIds()).toEqual([])
  })

  it('closes a dialog stacked on a sheet first', async () => {
    stubViewport(390)
    const sheet = await mountOverlay(BottomSheet)
    const dialog = await mountOverlay(Dialog)

    await pressBack()
    expect(dialog.value).toBe(false)
    expect(sheet.value).toBe(true)

    await pressBack()
    expect(sheet.value).toBe(false)
  })

  it('removes its entry when the screen grows past the breakpoint', async () => {
    const viewport = stubViewport(390)
    const open = await mountOverlay(Dialog)
    expect(overlayIds()).toHaveLength(1)

    viewport.resize(1280)
    await settle()

    expect(open.value).toBe(true)
    expect(overlayIds()).toEqual([])
  })

  it('closes a dialog.confirm on a phone', async () => {
    stubViewport(390)
    const app = createApp(Dialogs)
    app.mount(document.body.appendChild(document.createElement('div')))
    apps.push(app)
    const onCancel = vi.fn()

    dialog.confirm({ title: 'Archive ticket?', onCancel })
    await settle()
    expect(overlayIds()).toHaveLength(1)

    await pressBack()

    expect(onCancel).toHaveBeenCalledOnce()
    expect(overlayIds()).toEqual([])
  })
})
