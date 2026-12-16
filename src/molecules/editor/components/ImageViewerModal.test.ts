/**
 * @vitest-environment jsdom
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick } from 'vue'
import ImageViewerModal from './ImageViewerModal.vue'

let clock = 0

function touch(
  type: 'touchstart' | 'touchmove' | 'touchend',
  target: Element,
  y = 0,
) {
  const event = new Event(type, {
    bubbles: true,
    cancelable: type === 'touchmove',
  })
  const touches = type === 'touchend' ? [] : [{ clientX: 0, clientY: y }]
  Object.defineProperty(event, 'touches', { value: touches })
  Object.defineProperty(event, 'changedTouches', {
    value: [{ clientX: 0, clientY: y }],
  })
  target.dispatchEvent(event)
  return event
}

function advance(ms: number) {
  clock += ms
  vi.advanceTimersByTime(ms)
}

function drag(img: Element, distance: number) {
  touch('touchstart', img, 100)
  for (let y = 10; y <= distance; y += 10) {
    advance(50)
    touch('touchmove', img, 100 + y)
  }
  advance(16)
}

async function openViewer() {
  const updates: boolean[] = []
  const host = document.createElement('div')
  document.body.appendChild(host)
  const app = createApp({
    render: () =>
      h(ImageViewerModal, {
        show: true,
        images: [{ src: 'a.png', alt: 'A caption' }],
        initialIndex: 0,
        'onUpdate:show': (value: boolean) => updates.push(value),
      }),
  })
  app.mount(host)
  await nextTick()
  await nextTick()

  const img = document.querySelector('img') as HTMLImageElement
  const backdrop = document.querySelector('.inset-0.z-0') as HTMLElement
  const caption = document.querySelector('.text-center') as HTMLElement
  return { app, img, backdrop, caption, updates }
}

describe('ImageViewerModal swipe down to close', () => {
  beforeEach(() => {
    clock = 0
    vi.useFakeTimers({
      toFake: [
        'setTimeout',
        'clearTimeout',
        'requestAnimationFrame',
        'cancelAnimationFrame',
      ],
    })
    vi.spyOn(performance, 'now').mockImplementation(() => clock)
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })

  it('fades the backdrop and caption as the image is dragged down', async () => {
    const { app, img, backdrop, caption } = await openViewer()

    drag(img, 200)

    expect(backdrop.style.opacity).toBe('0.5')
    expect(caption.style.opacity).toBe('0.5')
    app.unmount()
  })

  it('keeps auto-hidden controls hidden while dragging', async () => {
    const { app, img, caption } = await openViewer()
    const controls = document.querySelector('.z-20') as HTMLElement
    img.dispatchEvent(new Event('mousemove', { bubbles: true }))
    advance(3100)
    await nextTick()
    expect(controls.classList).toContain('opacity-0')

    drag(img, 200)

    expect(caption.style.opacity).toBe('0')
    expect(controls.style.opacity).toBe('0')
    app.unmount()
  })

  it('springs back and clears the fade after a short drag', async () => {
    const { app, img, backdrop, caption, updates } = await openViewer()

    drag(img, 40)
    touch('touchend', img)
    advance(300)

    expect(updates).toEqual([])
    expect(backdrop.style.opacity).toBe('')
    expect(caption.style.opacity).toBe('')
    app.unmount()
  })

  it('closes after a long drag', async () => {
    const { app, img, updates } = await openViewer()

    drag(img, 300)
    touch('touchend', img)
    advance(300)

    expect(updates).toEqual([false])
    app.unmount()
  })

  it('keeps moving the image down when it closes past its own height', async () => {
    const { app, img } = await openViewer()
    const wrapper = img.parentElement as HTMLElement
    Object.defineProperty(wrapper, 'offsetHeight', { value: 200 })

    drag(img, 300)
    touch('touchend', img)

    expect(wrapper.style.transform).toBe('translateY(500px)')
    app.unmount()
  })

  it('does not drag while zoomed in', async () => {
    const { app, img, backdrop, updates } = await openViewer()
    const buttons = Array.from(document.querySelectorAll('button'))
    const zoomIndex = buttons.findIndex((b) => /%/.test(b.textContent ?? ''))
    buttons[zoomIndex + 1].click()
    await nextTick()

    drag(img, 300)
    touch('touchend', img)
    advance(300)

    expect(backdrop.style.opacity).toBe('')
    expect(updates).toEqual([])
    app.unmount()
  })
})
