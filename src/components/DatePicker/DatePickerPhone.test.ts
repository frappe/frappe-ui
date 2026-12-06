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

function mountPicker(
  initial = '',
  props: Record<string, unknown> = {},
  slots: Record<string, () => unknown> = {},
) {
  const value = ref(initial)
  const host = document.createElement('div')
  document.body.appendChild(host)
  app = createApp({
    render: () =>
      h(
        DatePicker,
        {
          label: 'Expected start date',
          modelValue: value.value,
          'onUpdate:modelValue': (v: string) => (value.value = v),
          ...props,
        },
        slots,
      ),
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
  )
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

  it('sets the tapped day, closes the sheet and returns focus', async () => {
    stubScreen(true)
    const { value, input } = mountPicker('2026-02-03')
    // A tap focuses the input before the click; jsdom does not.
    input.focus()
    input.click()
    await settle()

    sheet()!
      .querySelector<HTMLButtonElement>('[data-value="2026-02-10"]')!
      .click()
    await settle()

    expect(value.value).toBe('2026-02-10')
    expect(sheet()).toBeNull()
    expect(document.activeElement).toBe(input)
  })

  it('stays open after a pick with keepOpen', async () => {
    stubScreen(true)
    const { value, input } = mountPicker('2026-02-03', { keepOpen: true })
    input.click()
    await settle()

    sheet()!
      .querySelector<HTMLButtonElement>('[data-value="2026-02-10"]')!
      .click()
    await settle()

    expect(value.value).toBe('2026-02-10')
    expect(sheet()).not.toBeNull()
  })

  it('mounts with the sheet open when open is set', async () => {
    stubScreen(true)
    mountPicker('2026-02-03', { open: true })
    await settle()
    expect(sheet()).not.toBeNull()
  })

  it('leaves Clear out when the picker is not clearable', async () => {
    stubScreen(true)
    const { input } = mountPicker('2026-02-03', { clearable: false })
    input.click()
    await settle()
    expect(button('Clear')).toBeUndefined()
    expect(button('Today')).toBeDefined()
  })

  it('shows #actions as a row above the month', async () => {
    stubScreen(true)
    const { input } = mountPicker(
      '2026-02-03',
      {},
      {
        actions: () => h('button', 'Tomorrow'),
      },
    )
    input.click()
    await settle()

    const actions = sheet()!.querySelector('[data-slot="actions"]')!
    const grid = sheet()!.querySelector('[role="grid"]')!
    expect(actions.textContent).toBe('Tomorrow')
    expect(
      actions.compareDocumentPosition(grid) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('clears the value from the footer, and disables Clear when empty', async () => {
    stubScreen(true)
    const { value, input } = mountPicker('2026-02-03')
    input.click()
    await settle()

    button('Clear')!.click()
    await settle()
    expect(value.value).toBe('')

    input.click()
    await settle()
    expect(button('Clear')!.disabled).toBe(true)
  })

  it('sets today from the footer', async () => {
    stubScreen(true)
    const { value, input } = mountPicker()
    input.click()
    await settle()

    button('Today')!.click()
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
