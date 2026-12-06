/**
 * @vitest-environment jsdom
 */

import { describe, expect, it } from 'vitest'
import { createApp, ref } from 'vue'
import DateCalendar from './DateCalendar.vue'
import { calendarFluidKey } from './composables'

describe('Calendar date labels', () => {
  it('labels each date as a spoken date, not the ISO key', () => {
    const host = document.createElement('div')
    const app = createApp(DateCalendar, { modelValue: '2026-02-03' })
    app.mount(host)
    const cell = host.querySelector('[data-value="2026-02-03"]')
    expect(cell?.getAttribute('aria-label')).toBe('Tuesday, 3 February 2026')
    app.unmount()
  })
})

describe('Calendar fluid size', () => {
  function mountCalendar(fluid: boolean) {
    const host = document.createElement('div')
    const app = createApp(DateCalendar, { modelValue: '2026-02-03' })
    app.provide(calendarFluidKey, ref(fluid))
    app.mount(host)
    const weekRows = host.querySelectorAll('[role="grid"] [role="row"]')
    const cell = host.querySelector('[data-value="2026-02-03"]')
    return { app, weekRows, cell }
  }

  it('keeps fixed 28px cells by default', () => {
    const { app, weekRows, cell } = mountCalendar(false)
    expect(weekRows[1].classList.contains('flex')).toBe(true)
    expect(weekRows[1].classList.contains('grid-cols-7')).toBe(false)
    expect(cell?.classList.contains('size-7')).toBe(true)
    app.unmount()
  })

  it('splits each row into 7 equal columns with 44px cells', () => {
    const { app, weekRows, cell } = mountCalendar(true)
    weekRows.forEach((row) => {
      expect(row.classList.contains('grid-cols-7')).toBe(true)
    })
    expect(cell?.classList.contains('h-11')).toBe(true)
    expect(cell?.classList.contains('w-full')).toBe(true)
    expect(cell?.classList.contains('size-7')).toBe(false)
    app.unmount()
  })
})
