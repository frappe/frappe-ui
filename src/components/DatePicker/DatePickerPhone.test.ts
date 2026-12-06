/**
 * @vitest-environment jsdom
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref, type App } from 'vue'
import DatePicker from './DatePicker.vue'

// jsdom has no `matchMedia`. A phone matches the `max-width` query behind
// `smaller('sm')`; a desktop matches nothing.
function stubScreen(phone: boolean) {
  vi.stubGlobal('matchMedia', (media: string) => ({
    matches: phone && media.includes('max-width'),
    media,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }))
}

let app: App | null = null

function mountPicker(initial = '') {
  const value = ref(initial)
  const host = document.createElement('div')
  document.body.appendChild(host)
  app = createApp({
    render: () =>
      h(DatePicker, {
        label: 'Expected start date',
        modelValue: value.value,
        'onUpdate:modelValue': (v: string) => (value.value = v),
      }),
  })
  app.mount(host)
  return { value, input: host.querySelector('input')! }
}

async function settle() {
  for (let i = 0; i < 3; i++) await nextTick()
}

function sheet() {
  return document.querySelector<HTMLElement>('.bottom-sheet-content')
}

function button(label: string) {
  return Array.from(sheet()!.querySelectorAll('button')).find(
    (b) => b.textContent?.trim() === label,
  )!
}

afterEach(() => {
  app?.unmount()
  app = null
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

describe('DatePicker on a phone', () => {
  it('opens a sheet titled with the label, with the month filling it', async () => {
    stubScreen(true)
    const { input } = mountPicker('2026-02-03')
    expect(input.readOnly).toBe(true)

    input.click()
    await settle()

    expect(sheet()?.getAttribute('aria-label')).toBe('Expected start date')
    const week = sheet()!.querySelectorAll('[role="grid"] [role="row"]')[1]
    expect(week.classList.contains('grid-cols-7')).toBe(true)
  })

  it('sets the tapped day and closes the sheet', async () => {
    stubScreen(true)
    const { value, input } = mountPicker('2026-02-03')
    input.click()
    await settle()

    sheet()!
      .querySelector<HTMLButtonElement>('[data-value="2026-02-10"]')!
      .click()
    await settle()

    expect(value.value).toBe('2026-02-10')
    expect(sheet()).toBeNull()
  })

  it('clears the value from the footer, and disables Clear when empty', async () => {
    stubScreen(true)
    const { value, input } = mountPicker('2026-02-03')
    input.click()
    await settle()

    button('Clear').click()
    await settle()
    expect(value.value).toBe('')

    input.click()
    await settle()
    expect(button('Clear').disabled).toBe(true)
  })

  it('sets today from the footer', async () => {
    stubScreen(true)
    const { value, input } = mountPicker()
    input.click()
    await settle()

    button('Today').click()
    await settle()
    expect(value.value).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('DatePicker on a desktop', () => {
  it('keeps the typeable input and opens no sheet', async () => {
    stubScreen(false)
    const { input } = mountPicker('2026-02-03')
    expect(input.readOnly).toBe(false)

    input.click()
    await settle()
    expect(sheet()).toBeNull()
  })
})
