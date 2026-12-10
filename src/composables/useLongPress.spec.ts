// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, ref } from 'vue'
import { useLongPress } from './useLongPress'

/** jsdom has no PointerEvent constructor, so dress a MouseEvent as one. */
function pointer(
  type: string,
  { x = 0, y = 0, pointerType = 'touch', pointerId = 1 } = {},
) {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX: x,
    clientY: y,
  })
  Object.assign(event, { pointerType, pointerId })
  return event as PointerEvent
}

const scopes: ReturnType<typeof effectScope>[] = []

function setup(delay?: number) {
  const element = document.createElement('div')
  document.body.appendChild(element)
  const onLongPress = vi.fn()
  const scope = effectScope()
  scopes.push(scope)
  const result = scope.run(() =>
    useLongPress(ref(element), onLongPress, { delay }),
  )!
  const down = (options = {}) =>
    element.dispatchEvent(pointer('pointerdown', options))
  const up = (options = {}) =>
    element.dispatchEvent(pointer('pointerup', options))
  const click = () => {
    const event = new MouseEvent('click', { bubbles: true, cancelable: true })
    element.dispatchEvent(event)
    return event
  }
  return { element, onLongPress, scope, ...result, down, up, click }
}

beforeEach(() => vi.useFakeTimers())

afterEach(() => {
  scopes.splice(0).forEach((scope) => scope.stop())
  // Drop a click guard a test left waiting.
  window.dispatchEvent(new KeyboardEvent('keydown'))
  vi.restoreAllMocks()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('useLongPress', () => {
  it('fires once after the delay, with the pointerdown event', () => {
    const { down, onLongPress, isPressing } = setup()
    down()
    expect(isPressing.value).toBe(true)
    vi.advanceTimersByTime(400)
    expect(onLongPress).toHaveBeenCalledTimes(1)
    expect(onLongPress.mock.calls[0][0].type).toBe('pointerdown')
    expect(isPressing.value).toBe(false)
    vi.advanceTimersByTime(1000)
    expect(onLongPress).toHaveBeenCalledTimes(1)
  })

  it('does not fire before the delay', () => {
    const { down, onLongPress } = setup()
    down()
    vi.advanceTimersByTime(399)
    expect(onLongPress).not.toHaveBeenCalled()
  })

  it('takes a custom delay', () => {
    const { down, onLongPress } = setup(600)
    down()
    vi.advanceTimersByTime(500)
    expect(onLongPress).not.toHaveBeenCalled()
    vi.advanceTimersByTime(100)
    expect(onLongPress).toHaveBeenCalledTimes(1)
  })

  it('cancels on a move longer than 10 px', () => {
    const { down, element, onLongPress, isPressing } = setup()
    down({ x: 0, y: 0 })
    element.dispatchEvent(pointer('pointermove', { x: 0, y: 11 }))
    expect(isPressing.value).toBe(false)
    vi.advanceTimersByTime(400)
    expect(onLongPress).not.toHaveBeenCalled()
  })

  it('keeps the press through a move of 10 px or less', () => {
    const { down, element, onLongPress } = setup()
    down({ x: 0, y: 0 })
    element.dispatchEvent(pointer('pointermove', { x: 6, y: 8 }))
    vi.advanceTimersByTime(400)
    expect(onLongPress).toHaveBeenCalledTimes(1)
  })

  it('cancels on a scroll anywhere', () => {
    const { down, onLongPress } = setup()
    const scroller = document.createElement('div')
    document.body.appendChild(scroller)
    down()
    scroller.dispatchEvent(new Event('scroll'))
    vi.advanceTimersByTime(400)
    expect(onLongPress).not.toHaveBeenCalled()
  })

  it('cancels on pointercancel', () => {
    const { down, element, onLongPress } = setup()
    down()
    element.dispatchEvent(pointer('pointercancel'))
    vi.advanceTimersByTime(400)
    expect(onLongPress).not.toHaveBeenCalled()
  })

  it('cancels on pointerup before the delay, and lets the click through', () => {
    const { down, up, click, onLongPress } = setup()
    down()
    vi.advanceTimersByTime(200)
    up()
    vi.advanceTimersByTime(400)
    expect(onLongPress).not.toHaveBeenCalled()
    expect(click().defaultPrevented).toBe(false)
  })

  it('ignores a mouse', () => {
    const { down, onLongPress, isPressing } = setup()
    down({ pointerType: 'mouse' })
    expect(isPressing.value).toBe(false)
    vi.advanceTimersByTime(400)
    expect(onLongPress).not.toHaveBeenCalled()
  })

  it('accepts a pen', () => {
    const { down, onLongPress } = setup()
    down({ pointerType: 'pen' })
    vi.advanceTimersByTime(400)
    expect(onLongPress).toHaveBeenCalledTimes(1)
  })

  it('cancels when a second finger goes down', () => {
    const { down, onLongPress } = setup()
    down({ pointerId: 1 })
    down({ pointerId: 2 })
    vi.advanceTimersByTime(400)
    expect(onLongPress).not.toHaveBeenCalled()
  })

  it('swallows exactly the click that ends a fired press', () => {
    const { down, up, click, element } = setup()
    const onClick = vi.fn()
    element.addEventListener('click', onClick)
    down()
    vi.advanceTimersByTime(400)
    up()
    expect(click().defaultPrevented).toBe(true)
    expect(onClick).not.toHaveBeenCalled()
    expect(click().defaultPrevented).toBe(false)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('stops waiting for that click at the next pointerdown or keydown', () => {
    const { down, up, click } = setup()
    down()
    vi.advanceTimersByTime(400)
    up()
    window.dispatchEvent(new KeyboardEvent('keydown'))
    expect(click().defaultPrevented).toBe(false)

    down()
    vi.advanceTimersByTime(400)
    up()
    down({ pointerType: 'mouse' })
    expect(click().defaultPrevented).toBe(false)
  })

  it('stops waiting for that click after a second', () => {
    const { down, up, click } = setup()
    down()
    vi.advanceTimersByTime(400)
    up()
    vi.advanceTimersByTime(1000)
    expect(click().defaultPrevented).toBe(false)
  })

  it('holds no callout and no selection during the press, then restores', () => {
    const { down, up, element } = setup()
    element.style.userSelect = 'text'
    // jsdom drops -webkit-* properties, so watch the calls for those.
    const setProperty = vi.spyOn(element.style, 'setProperty')
    const removeProperty = vi.spyOn(element.style, 'removeProperty')
    down()
    expect(element.style.userSelect).toBe('none')
    expect(setProperty).toHaveBeenCalledWith('-webkit-touch-callout', 'none')
    expect(setProperty).toHaveBeenCalledWith('-webkit-user-select', 'none')
    vi.advanceTimersByTime(400)
    up()
    expect(element.style.userSelect).toBe('text')
    expect(removeProperty).toHaveBeenCalledWith('-webkit-touch-callout')
    expect(removeProperty).toHaveBeenCalledWith('-webkit-user-select')
  })

  it('restores the styles after a cancelled press too', () => {
    const { down, up, element } = setup()
    down()
    up()
    expect(element.style.userSelect).toBe('')
  })

  it('vibrates when the press fires', () => {
    const vibrate = vi.fn()
    vi.stubGlobal('navigator', { ...navigator, vibrate })
    const { down } = setup()
    down()
    expect(vibrate).not.toHaveBeenCalled()
    vi.advanceTimersByTime(400)
    expect(vibrate).toHaveBeenCalledWith(10)
  })

  it('fires without navigator.vibrate', () => {
    vi.stubGlobal('navigator', { ...navigator, vibrate: undefined })
    const { down, onLongPress } = setup()
    down()
    expect(() => vi.advanceTimersByTime(400)).not.toThrow()
    expect(onLongPress).toHaveBeenCalledTimes(1)
  })

  it('stop() ends a press in progress and removes the listener', () => {
    const { down, stop, onLongPress, element } = setup()
    down()
    stop()
    expect(element.style.userSelect).toBe('')
    vi.advanceTimersByTime(400)
    down()
    vi.advanceTimersByTime(400)
    expect(onLongPress).not.toHaveBeenCalled()
  })

  it('removes the listener when its scope is disposed', () => {
    const { down, scope, onLongPress } = setup()
    scope.stop()
    down()
    vi.advanceTimersByTime(400)
    expect(onLongPress).not.toHaveBeenCalled()
  })

  it('ends a press in progress when its scope is disposed', () => {
    const { down, scope, onLongPress, element } = setup()
    down()
    scope.stop()
    expect(element.style.userSelect).toBe('')
    vi.advanceTimersByTime(400)
    expect(onLongPress).not.toHaveBeenCalled()
  })
})
