/**
 * @vitest-environment jsdom
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref, type App } from 'vue'
import PullToRefresh from './PullToRefresh.vue'

/**
 * These specs drive the gesture with synthetic touch events and assert its
 * state: `data-state`, whether a move was prevented, and whether `onRefresh`
 * ran. jsdom has no layout, so `scrollTop` is a plain writable property here.
 */

/** A finger travel whose damped pull (x 0.55) passes the 64px line. */
const PAST_LINE = 150
/** A finger travel whose damped pull stays short of it. */
const SHORT_OF_LINE = 80

/**
 * jsdom has `TouchEvent` but no `Touch`, so its init dictionary cannot build a
 * touch list. The component reads only `touches`, `type` and `cancelable`.
 */
function touch(
  type: 'touchstart' | 'touchmove' | 'touchend' | 'touchcancel',
  target: Element,
  x = 0,
  y = 0,
  fingers = 1,
) {
  const event = new Event(type, {
    bubbles: true,
    cancelable: type === 'touchmove',
  })
  const touches =
    type === 'touchend' || type === 'touchcancel'
      ? []
      : Array.from({ length: fingers }, () => ({ clientX: x, clientY: y }))
  Object.defineProperty(event, 'touches', { value: touches })
  target.dispatchEvent(event)
  return event
}

interface Harness {
  app: App
  root: HTMLElement
  content: HTMLElement
  disabled: ReturnType<typeof ref<boolean>>
}

let harness: Harness | null = null

function mount(
  onRefresh?: () => unknown,
  { scrollTop = 0, slot = () => h('p', 'Rows') } = {},
): Harness {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const disabled = ref(false)
  const app = createApp({
    render: () =>
      h(PullToRefresh, { onRefresh, disabled: disabled.value }, slot),
  })
  app.mount(host)
  const root = host.firstElementChild as HTMLElement
  Object.defineProperty(root, 'scrollTop', {
    value: scrollTop,
    writable: true,
    configurable: true,
  })
  // The listener follows the scroll position, as it does after a real scroll.
  root.dispatchEvent(new Event('scroll'))
  const content = root.querySelector('[data-slot="content"]') as HTMLElement
  harness = { app, root, content, disabled }
  return harness
}

/** Touch down at the top, move down by `distance`, and return the last move. */
function pull(target: Element, distance: number, dx = 0) {
  touch('touchstart', target, 0, 0)
  touch('touchmove', target, dx / 2, distance / 2)
  return touch('touchmove', target, dx, distance)
}

afterEach(() => {
  harness?.app.unmount()
  harness = null
  document.body.innerHTML = ''
})

describe('PullToRefresh', () => {
  it('renders its slot in a scroll area, idle', () => {
    const { root, content } = mount()
    expect(root.getAttribute('data-slot')).toBe('pull-to-refresh')
    expect(root.getAttribute('data-state')).toBe('idle')
    expect(root.className).toContain('overflow-y-auto')
    expect(root.className).toContain('overscroll-y-contain')
    expect(content.textContent).toBe('Rows')
  })

  it('shows "Pull to refresh" while short of the line', async () => {
    const onRefresh = vi.fn()
    const { root, content } = mount(onRefresh)
    const move = pull(content, SHORT_OF_LINE)
    await nextTick()
    expect(move.defaultPrevented).toBe(true)
    expect(root.getAttribute('data-state')).toBe('pulling')
    expect(root.textContent).toContain('Pull to refresh')
    expect(content.style.transform).toBe('translateY(44px)')
  })

  it('does nothing when let go short of the line', async () => {
    const onRefresh = vi.fn()
    const { root, content } = mount(onRefresh)
    pull(content, SHORT_OF_LINE)
    touch('touchend', content)
    await nextTick()
    expect(onRefresh).not.toHaveBeenCalled()
    expect(root.getAttribute('data-state')).toBe('idle')
    expect(content.style.transform).toBe('')
  })

  it('refreshes past the line and waits for the promise', async () => {
    let settle!: () => void
    const onRefresh = vi.fn(() => new Promise<void>((r) => (settle = r)))
    const { root, content } = mount(onRefresh)

    pull(content, PAST_LINE)
    await nextTick()
    expect(root.getAttribute('data-state')).toBe('ready')
    expect(root.textContent).toContain('Release to refresh')

    touch('touchend', content)
    await nextTick()
    expect(onRefresh).toHaveBeenCalledTimes(1)
    expect(root.getAttribute('data-state')).toBe('refreshing')
    expect(content.getAttribute('aria-busy')).toBe('true')
    expect(root.querySelector('[aria-live="polite"]')!.textContent).toContain(
      'Refreshing',
    )
    expect(content.style.transform).toBe('translateY(52px)')

    // A second pull while the first refresh runs is ignored.
    pull(content, PAST_LINE)
    touch('touchend', content)
    expect(onRefresh).toHaveBeenCalledTimes(1)

    settle()
    await vi.waitFor(() => expect(root.getAttribute('data-state')).toBe('idle'))
    expect(content.style.transform).toBe('')
  })

  it('caps the pull', async () => {
    const { content } = mount(vi.fn())
    pull(content, 1000)
    await nextTick()
    expect(content.style.transform).toBe('translateY(110px)')
  })

  it('ends the refresh when onRefresh rejects', async () => {
    const errors: unknown[] = []
    const onRefresh = () => Promise.reject(new Error('offline'))
    const host = document.createElement('div')
    const app = createApp({ render: () => h(PullToRefresh, { onRefresh }) })
    app.config.errorHandler = (error) => void errors.push(error)
    app.mount(host)
    const root = host.firstElementChild as HTMLElement
    harness = {
      app,
      root,
      content: root.querySelector('[data-slot="content"]')!,
      disabled: ref(false),
    }

    pull(root, PAST_LINE)
    touch('touchend', root)
    await vi.waitFor(() => expect(errors).toHaveLength(1))
    expect(root.getAttribute('data-state')).toBe('idle')
  })

  it('leaves a mostly sideways swipe alone', async () => {
    const onRefresh = vi.fn()
    const { root, content } = mount(onRefresh)
    const move = pull(content, 40, 120)
    touch('touchend', content)
    await nextTick()
    expect(move.defaultPrevented).toBe(false)
    expect(root.getAttribute('data-state')).toBe('idle')
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('leaves an upward move to the scroller', async () => {
    const { root, content } = mount(vi.fn())
    const move = pull(content, -PAST_LINE)
    await nextTick()
    expect(move.defaultPrevented).toBe(false)
    expect(root.getAttribute('data-state')).toBe('idle')
  })

  it('does not pull when the content is scrolled down', async () => {
    const onRefresh = vi.fn()
    const { root, content } = mount(onRefresh, { scrollTop: 200 })
    const move = pull(content, PAST_LINE)
    touch('touchend', content)
    await nextTick()
    expect(move.defaultPrevented).toBe(false)
    expect(root.getAttribute('data-state')).toBe('idle')
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('does not pull when disabled', async () => {
    const onRefresh = vi.fn()
    const { root, content, disabled } = mount(onRefresh)
    disabled.value = true
    await nextTick()
    expect(root.hasAttribute('data-disabled')).toBe(true)
    const move = pull(content, PAST_LINE)
    touch('touchend', content)
    expect(move.defaultPrevented).toBe(false)
    expect(onRefresh).not.toHaveBeenCalled()

    disabled.value = false
    await nextTick()
    pull(content, PAST_LINE)
    touch('touchend', content)
    expect(onRefresh).toHaveBeenCalledTimes(1)
  })

  it('does not start on a text field', async () => {
    const onRefresh = vi.fn()
    const { root } = mount(onRefresh, { slot: () => h('input') })
    const input = root.querySelector('input')!
    const move = pull(input, PAST_LINE)
    touch('touchend', input)
    expect(move.defaultPrevented).toBe(false)
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('gives way to a move something inside already claimed', async () => {
    const onRefresh = vi.fn()
    const { root, content } = mount(onRefresh)
    touch('touchstart', content, 0, 0)
    touch('touchmove', content, 0, 50)
    content.addEventListener('touchmove', (e) => e.preventDefault(), {
      once: true,
    })
    touch('touchmove', content, 0, PAST_LINE)
    touch('touchend', content)
    await nextTick()
    expect(root.getAttribute('data-state')).toBe('idle')
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('cancels on a second finger and on touchcancel', async () => {
    const onRefresh = vi.fn()
    const { root, content } = mount(onRefresh)
    pull(content, PAST_LINE)
    touch('touchstart', content, 0, 0, 2)
    touch('touchend', content)
    expect(onRefresh).not.toHaveBeenCalled()

    pull(content, PAST_LINE)
    touch('touchcancel', content)
    await nextTick()
    expect(onRefresh).not.toHaveBeenCalled()
    expect(root.getAttribute('data-state')).toBe('idle')
  })

  it('uses the caller text for each hint', async () => {
    const host = document.createElement('div')
    const app = createApp({
      render: () =>
        h(PullToRefresh, {
          onRefresh: () => new Promise(() => {}),
          pullText: 'Tirer',
          releaseText: 'Relâcher',
          refreshingText: 'Actualisation',
        }),
    })
    app.mount(host)
    const root = host.firstElementChild as HTMLElement
    harness = { app, root, content: root, disabled: ref(false) }

    pull(root, SHORT_OF_LINE)
    await nextTick()
    expect(root.textContent).toContain('Tirer')
    pull(root, PAST_LINE)
    await nextTick()
    expect(root.textContent).toContain('Relâcher')
    touch('touchend', root)
    await nextTick()
    expect(root.textContent).toContain('Actualisation')
  })

  it('waits for the slop before it decides or prevents a move', async () => {
    const { root, content } = mount(vi.fn())
    touch('touchstart', content, 0, 0)
    const small = touch('touchmove', content, 0, 4)
    await nextTick()
    expect(small.defaultPrevented).toBe(false)
    expect(root.getAttribute('data-state')).toBe('idle')
    expect(touch('touchmove', content, 0, 40).defaultPrevented).toBe(true)
  })

  it('holds a non-passive touchmove listener only at the top', () => {
    const { root } = mount(vi.fn())
    const remove = vi.spyOn(root, 'removeEventListener')
    const add = vi.spyOn(root, 'addEventListener')
    root.scrollTop = 200
    root.dispatchEvent(new Event('scroll'))
    expect(remove).toHaveBeenCalledWith('touchmove', expect.any(Function))
    root.scrollTop = 0
    root.dispatchEvent(new Event('scroll'))
    expect(add).toHaveBeenCalledWith('touchmove', expect.any(Function), {
      passive: false,
    })
  })

  it('does not pull without a refresh handler', async () => {
    const { root, content } = mount()
    const move = pull(content, PAST_LINE)
    await nextTick()
    expect(move.defaultPrevented).toBe(false)
    expect(root.getAttribute('data-state')).toBe('idle')
  })

  it('lets a scrolled list inside scroll back up first', async () => {
    const onRefresh = vi.fn()
    const { root } = mount(onRefresh, {
      slot: () => h('div', { class: 'inner' }, [h('p', 'Row')]),
    })
    const inner = root.querySelector('.inner') as HTMLElement
    for (const [key, value] of Object.entries({
      scrollHeight: 1000,
      clientHeight: 200,
      scrollTop: 300,
    })) {
      Object.defineProperty(inner, key, { value, configurable: true })
    }
    inner.style.overflowY = 'auto'
    const row = inner.querySelector('p')!
    const move = pull(row, PAST_LINE)
    touch('touchend', row)
    expect(move.defaultPrevented).toBe(false)
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('gives way to a move claimed by a window capture listener', async () => {
    const onRefresh = vi.fn()
    const { root, content } = mount(onRefresh)
    const claim = (e: Event) => e.preventDefault()
    touch('touchstart', content, 0, 0)
    touch('touchmove', content, 0, 50)
    // Not passive: a touchmove listener on window is passive by default.
    window.addEventListener('touchmove', claim, {
      capture: true,
      passive: false,
    })
    touch('touchmove', content, 0, PAST_LINE)
    window.removeEventListener('touchmove', claim, { capture: true })
    touch('touchend', content)
    await nextTick()
    expect(root.getAttribute('data-state')).toBe('idle')
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('finishes a running refresh when disabled meanwhile', async () => {
    let settle!: () => void
    const onRefresh = vi.fn(() => new Promise<void>((r) => (settle = r)))
    const { root, content, disabled } = mount(onRefresh)
    pull(content, PAST_LINE)
    touch('touchend', content)
    disabled.value = true
    await nextTick()
    expect(root.getAttribute('data-state')).toBe('refreshing')
    expect(content.style.transform).toBe('translateY(52px)')
    settle()
    await vi.waitFor(() => expect(root.getAttribute('data-state')).toBe('idle'))
  })

  it('ends a pull when disabled mid-gesture', async () => {
    const onRefresh = vi.fn()
    const { root, content, disabled } = mount(onRefresh)
    pull(content, PAST_LINE)
    disabled.value = true
    await nextTick()
    touch('touchend', content)
    expect(root.getAttribute('data-state')).toBe('idle')
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('unmounts cleanly during a refresh', async () => {
    let settle!: () => void
    const { app, content } = mount(() => new Promise<void>((r) => (settle = r)))
    pull(content, PAST_LINE)
    touch('touchend', content)
    app.unmount()
    harness = null
    settle()
    await nextTick()
  })
})
