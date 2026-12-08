// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, shallowReactive } from 'vue'
import { init, type ECharts, type EChartsOption } from 'echarts'
import EChartsComponent from './ECharts.vue'

vi.mock('echarts', () => ({ init: vi.fn() }))

class ObservedResize {
  static instances: ObservedResize[] = []
  observe = vi.fn((target: Element) => {
    if (!(target instanceof Element)) throw new TypeError('Expected an Element')
  })
  unobserve = vi.fn()
  disconnect = vi.fn()
  constructor(readonly callback: ResizeObserverCallback) {
    ObservedResize.instances.push(this)
  }
  resize() {
    this.callback([], this as unknown as ResizeObserver)
  }
}

let app: ReturnType<typeof createApp> | undefined
let host: HTMLDivElement
let chart: {
  setOption: ReturnType<typeof vi.fn>
  resize: ReturnType<typeof vi.fn>
  on: ReturnType<typeof vi.fn>
  isDisposed: ReturnType<typeof vi.fn>
  dispose: ReturnType<typeof vi.fn>
}

beforeEach(() => {
  vi.useFakeTimers()
  ObservedResize.instances = []
  vi.stubGlobal('ResizeObserver', ObservedResize)
  chart = {
    setOption: vi.fn(),
    resize: vi.fn(),
    on: vi.fn(),
    isDisposed: vi.fn(() => false),
    dispose: vi.fn(() => chart.isDisposed.mockReturnValue(true)),
  }
  vi.mocked(init).mockReturnValue(chart as unknown as ECharts)
  host = document.createElement('div')
  document.body.append(host)
})

afterEach(() => {
  app?.unmount()
  app = undefined
  host.remove()
  vi.clearAllTimers()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

function mount(options: EChartsOption = {}) {
  const props = shallowReactive({ options })
  app = createApp(() => h(EChartsComponent, props))
  app.mount(host)
  return props
}

function unmount() {
  app!.unmount()
  app = undefined
}

describe('experimental ECharts lifecycle', () => {
  it('does not observe a cleared element when removed before the delayed subscription', () => {
    mount()
    const observer = ObservedResize.instances[0]
    vi.advanceTimersByTime(100)
    unmount()

    expect(() => vi.advanceTimersByTime(500)).not.toThrow()
    expect(observer.observe).not.toHaveBeenCalled()
    expect(observer.disconnect).toHaveBeenCalledOnce()
    expect(chart.dispose).toHaveBeenCalledOnce()
  })

  it('does not resize a removed chart when a debounced callback was pending', () => {
    mount()
    const observer = ObservedResize.instances[0]
    vi.advanceTimersByTime(500)
    expect(observer.observe.mock.calls[0][0]).toBeInstanceOf(HTMLElement)
    observer.resize()
    unmount()
    vi.advanceTimersByTime(250)

    expect(chart.resize).not.toHaveBeenCalled()
    expect(observer.disconnect).toHaveBeenCalledOnce()
    expect(chart.dispose).toHaveBeenCalledOnce()
  })

  it('keeps resizing and applying new options while mounted', async () => {
    const props = mount({ title: { text: 'Initial' } })
    vi.advanceTimersByTime(500)
    ObservedResize.instances[0].resize()
    vi.advanceTimersByTime(250)
    expect(chart.resize).toHaveBeenCalledOnce()
    props.options = { title: { text: 'Updated' } }
    await nextTick()
    expect(chart.setOption).toHaveBeenLastCalledWith(props.options, true)
    expect(chart.dispose).not.toHaveBeenCalled()
  })
})
