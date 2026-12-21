/**
 * @vitest-environment jsdom
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref, type App } from 'vue'
import Calendar from './Calendar.vue'
import type { CalendarMode } from './types'

type Exposed = {
  increment: () => void
  decrement: () => void
  setCalendarDate: (d?: Date | string) => void
  updateActiveView: (mode: CalendarMode) => void
}

const HOUR = 50
const LABEL_ROOM = 10
const topOf = (hour: number) => hour * HOUR - LABEL_ROOM

let app: App | null = null

/** jsdom does no layout: a scroll is kept here, per element, as a browser would. */
const tops = new WeakMap<Element, number>()
let scrolled: Element | null = null

function fakeScroll() {
  scrolled = null
  const move = (el: Element, top: number) => {
    tops.set(el, top)
    scrolled = el
  }
  Element.prototype.scrollTo = function (this: Element, opts?: unknown) {
    move(this, (opts as ScrollToOptions).top ?? 0)
  } as Element['scrollTo']
  Element.prototype.scrollBy = function (
    this: Element,
    _x?: unknown,
    y?: number,
  ) {
    move(this, (tops.get(this) ?? 0) + (y ?? 0))
  } as Element['scrollBy']
}

async function mountCalendar(defaultMode: CalendarMode) {
  const calendar = ref<Exposed | null>(null)
  const host = document.createElement('div')
  document.body.appendChild(host)
  app = createApp({
    render: () =>
      h(Calendar, {
        ref: calendar,
        events: [],
        config: { enableShortcuts: false, defaultMode, hourHeight: HOUR },
      }),
  })
  app.mount(host)
  await settle()
  return calendar
}

async function settle() {
  await nextTick()
  await nextTick()
}

const gridTop = () => (scrolled ? tops.get(scrolled) : undefined)
const readerScrollsTo = (top: number) => scrolled && tops.set(scrolled, top)

describe('Calendar hour grid scroll', () => {
  beforeEach(() => {
    // Wednesday 5 August 2026, 2:30 pm.
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 7, 5, 14, 30))
    fakeScroll()
  })

  afterEach(() => {
    app?.unmount()
    app = null
    document.body.innerHTML = ''
    vi.useRealTimers()
  })

  it.each<CalendarMode>(['Week', 'Day'])(
    'opens the %s view with the hour before now at the top',
    async (mode) => {
      await mountCalendar(mode)
      expect(gridTop()).toBe(topOf(13))
    },
  )

  it('opens a week without today in the morning', async () => {
    const calendar = await mountCalendar('Month')
    calendar.value!.setCalendarDate(new Date(2026, 8, 16))
    await settle()
    calendar.value!.updateActiveView('Week')
    await settle()

    expect(gridTop()).toBe(topOf(8))
  })

  it('keeps the scroll between weeks, and brings now back on Today and the arrows', async () => {
    const calendar = await mountCalendar('Week')
    readerScrollsTo(0)

    calendar.value!.increment()
    await settle()
    expect(gridTop()).toBe(0)

    calendar.value!.setCalendarDate(new Date(2026, 7, 5))
    await settle()
    expect(gridTop()).toBe(0)

    calendar.value!.increment()
    await settle()
    calendar.value!.decrement()
    await settle()
    expect(gridTop()).toBe(topOf(13))

    readerScrollsTo(0)
    calendar.value!.setCalendarDate()
    await settle()
    expect(gridTop()).toBe(topOf(13))
  })
})
