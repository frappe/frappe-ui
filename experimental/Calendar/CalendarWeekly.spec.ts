/**
 * @vitest-environment jsdom
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import CalendarWeekly from './CalendarWeekly.vue'
import {
  ACTIVE_VIEW_KEY,
  CALENDAR_ACTIONS_KEY,
  CALENDAR_CONFIG_KEY,
  type CalendarActions,
  type CalendarConfig,
  type CalendarEvent,
} from './types'

const week = [3, 4, 5, 6, 7, 8, 9].map((d) => new Date(2026, 7, d)) // Mon 3 Aug – Sun 9 Aug

const config = {
  scrollToHour: 9,
  disableModes: [],
  defaultMode: 'Week',
  isEditMode: true,
  eventIcons: {},
  hourHeight: 50,
  enableShortcuts: false,
  showIcon: false,
  timeFormat: '12h',
  weekends: [],
  weekStart: 0,
} as unknown as CalendarConfig

async function mountWeek(
  events: CalendarEvent[] = [],
  props: Record<string, unknown> = {},
) {
  const handleCellClick = vi.fn()
  const actions = { handleCellClick, props } as unknown as CalendarActions
  const host = document.createElement('div')
  document.body.appendChild(host)
  const app = createApp({
    render: () => h(CalendarWeekly, { events, config, weeklyDates: week }),
  })
  app.provide(CALENDAR_ACTIONS_KEY, actions)
  app.provide(CALENDAR_CONFIG_KEY, config)
  app.provide(ACTIVE_VIEW_KEY, ref('Week'))
  app.mount(host)
  await nextTick()
  return { app, host, handleCellClick }
}

describe('CalendarWeekly grid cells', () => {
  beforeEach(() => {
    // jsdom has no layout, and the grid scrolls to its first hour on mount.
    Element.prototype.scrollTo = vi.fn()
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  /*
   * A click anywhere on the grid starts an event, so a pointer on every empty
   * cell tells the user nothing, and the Day and Month views never set one.
   * The cells keep the cursor they inherit; what is a control keeps its own.
   */
  it('draws the empty all-day and hour cells with the default cursor', async () => {
    const { app, host } = await mountWeek()
    const cells = Array.from(host.querySelectorAll('.cell'))

    expect(cells.length).toBeGreaterThan(week.length)
    for (const cell of cells) {
      expect(cell.classList.contains('cursor-pointer')).toBe(false)
    }
    app.unmount()
  })

  it('still starts an event from a click on an empty cell', async () => {
    const { app, host, handleCellClick } = await mountWeek()
    ;(host.querySelector('[data-time-grid] .cell') as HTMLElement).click()

    expect(handleCellClick).toHaveBeenCalledTimes(1)
    app.unmount()
  })
})

describe('CalendarWeekly event click', () => {
  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  /*
   * A click on an event that can also be double-clicked waits to see whether a
   * second click follows before it opens anything. The pill the reader clicked
   * shows it was clicked at once all the same: only the opening waits.
   */
  it('marks a clicked event active before the double-click wait ends', async () => {
    const onClick = vi.fn()
    const { app, host } = await mountWeek(
      [
        {
          id: 'standup',
          title: 'Standup',
          fromDate: '2026-08-04',
          toDate: '2026-08-04',
          fromTime: '10:00',
          toTime: '11:00',
        },
      ],
      { onClick, onDblClick: vi.fn() },
    )
    const pill = host.querySelector('.event') as HTMLElement
    pill.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
    await nextTick()

    expect(pill.classList.contains('active')).toBe(true)
    expect(onClick).not.toHaveBeenCalled()

    vi.advanceTimersByTime(200)
    expect(onClick).toHaveBeenCalledTimes(1)
    app.unmount()
  })

  /*
   * An overnight event is drawn as a piece in each day it touches. Pointing at
   * one piece lights every piece, as opening it does, so the two read as one
   * event and not as two.
   */
  it('lights every piece of an event while the pointer is on one', async () => {
    const { app, host } = await mountWeek([
      {
        id: 'night-shift',
        title: 'Night shift',
        fromDate: '2026-08-04',
        toDate: '2026-08-05',
        fromTime: '22:00',
        toTime: '02:00',
      },
    ])
    const pieces = Array.from(host.querySelectorAll('.event'))
    expect(pieces).toHaveLength(2)

    pieces[0].dispatchEvent(new MouseEvent('mouseenter'))
    await nextTick()
    for (const piece of pieces) {
      expect(piece.classList.contains('hovered')).toBe(true)
    }

    pieces[0].dispatchEvent(new MouseEvent('mouseleave'))
    await nextTick()
    for (const piece of pieces) {
      expect(piece.classList.contains('hovered')).toBe(false)
    }
    app.unmount()
  })
})

describe('CalendarWeekly stacked events', () => {
  beforeEach(() => {
    Element.prototype.scrollTo = vi.fn()
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  const invite = (id: string, more: Partial<CalendarEvent> = {}) =>
    ({
      id,
      title: id,
      fromDate: '2026-08-04',
      toDate: '2026-08-04',
      fromTime: '17:00',
      toTime: '18:00',
      ...more,
    }) as CalendarEvent

  /** The box each pill's wrapper is placed in: its top, height and end edge. */
  const boxes = (host: HTMLElement) =>
    Array.from(host.querySelectorAll('.event')).map((pill) => {
      const style =
        (pill.parentElement as HTMLElement).getAttribute('style') ?? ''
      return {
        title: pill.textContent?.trim().split(/\s/)[0],
        top: style.match(/top: ([\d.]+px)/)?.[1],
        height: style.match(/height: ([\d.]+px)/)?.[1],
        end: style.match(/inset-inline-end: ([^;]+)/)?.[1],
      }
    })

  /*
   * A pill over another is stepped in from its edges so a rim of the fill
   * beneath shows round it. An outline-only pill has no fill for that rim, and
   * the step drew its outline round the outline on top: two frames, one inside
   * the other. Over it, the pill on top keeps to its lines.
   */
  it('lines a pill up with an outline-only pill beneath it', async () => {
    const { app, host } = await mountWeek([
      invite('back', { isUnanswered: true }),
      invite('front', { isUnanswered: true }),
    ])
    const [back, front] = boxes(host)
    expect(front.top).toBe(back.top)
    expect(front.height).toBe(back.height)
    expect(front.end).toBe(back.end)
    app.unmount()
  })

  it('still steps a pill in from a filled pill beneath it', async () => {
    const { app, host } = await mountWeek([invite('back'), invite('front')])
    const [back, front] = boxes(host)
    expect(front.top).not.toBe(back.top)
    expect(front.end).not.toBe(back.end)
    app.unmount()
  })
})
