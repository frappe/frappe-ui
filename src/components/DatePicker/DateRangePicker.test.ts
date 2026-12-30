/**
 * @vitest-environment jsdom
 */

import { describe, expect, it, vi } from 'vitest'
import { createApp, nextTick } from 'vue'
import DateRangePicker from './DateRangePicker.vue'

function mountPicker(props: Record<string, unknown>) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const app = createApp(DateRangePicker, props)
  app.mount(host)
  return {
    host,
    unmount: () => {
      app.unmount()
      host.remove()
    },
  }
}

async function typeAndBlur(input: HTMLInputElement, value: string) {
  input.focus()
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
  await nextTick()
  input.dispatchEvent(new FocusEvent('blur', { bubbles: true }))
  await nextTick()
}

describe('DateRangePicker emptied input', () => {
  it('restores the range without emitting when it is not clearable', async () => {
    const onUpdate = vi.fn()
    const onChange = vi.fn()
    const { host, unmount } = mountPicker({
      modelValue: ['2025-01-01', '2025-01-10'],
      clearable: false,
      'onUpdate:modelValue': onUpdate,
      onChange,
    })

    const input = host.querySelector('input')!
    await typeAndBlur(input, '')

    expect(input.value).toBe('2025-01-01 to 2025-01-10')
    expect(onUpdate).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalled()
    unmount()
  })

  it('restores the range when only one date is typed and it is not clearable', async () => {
    const onUpdate = vi.fn()
    const { host, unmount } = mountPicker({
      modelValue: ['2025-01-01', '2025-01-10'],
      clearable: false,
      'onUpdate:modelValue': onUpdate,
    })

    const input = host.querySelector('input')!
    await typeAndBlur(input, '2025-01-05')

    expect(input.value).toBe('2025-01-01 to 2025-01-10')
    expect(onUpdate).not.toHaveBeenCalled()
    unmount()
  })

  it('keeps the year on the blur after a restore when the format has none', async () => {
    const onUpdate = vi.fn()
    const { host, unmount } = mountPicker({
      modelValue: ['2020-01-01', '2020-01-10'],
      clearable: false,
      format: 'MMM D',
      'onUpdate:modelValue': onUpdate,
    })

    const input = host.querySelector('input')!
    await typeAndBlur(input, '')
    await typeAndBlur(input, 'Jan 1 to Jan 10')

    expect(onUpdate).not.toHaveBeenCalled()
    unmount()
  })

  it('clears the range by default', async () => {
    const onUpdate = vi.fn()
    const { host, unmount } = mountPicker({
      modelValue: ['2025-01-01', '2025-01-10'],
      'onUpdate:modelValue': onUpdate,
    })

    const input = host.querySelector('input')!
    await typeAndBlur(input, '')

    expect(input.value).toBe('')
    expect(onUpdate).toHaveBeenCalledExactlyOnceWith([])
    unmount()
  })
})

describe('DateRangePicker invalid typed input', () => {
  it('reverts to the existing range without clearing or emitting on invalid text', async () => {
    const onUpdate = vi.fn()
    const onChange = vi.fn()
    const { host, unmount } = mountPicker({
      modelValue: ['2025-01-01', '2025-01-10'],
      'onUpdate:modelValue': onUpdate,
      onChange,
    })

    const input = host.querySelector('input')!
    expect(input.value).toBe('2025-01-01 to 2025-01-10')

    await typeAndBlur(input, 'not a date')

    expect(input.value).toBe('2025-01-01 to 2025-01-10')
    expect(onUpdate).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalled()
    unmount()
  })

  it('reverts to the existing range when the end is not a date', async () => {
    const onUpdate = vi.fn()
    const { host, unmount } = mountPicker({
      modelValue: ['2025-01-01', '2025-01-10'],
      'onUpdate:modelValue': onUpdate,
    })

    const input = host.querySelector('input')!
    await typeAndBlur(input, '2025-01-05 to hello')

    expect(input.value).toBe('2025-01-01 to 2025-01-10')
    expect(onUpdate).not.toHaveBeenCalled()
    unmount()
  })

  it('reverts to the existing range when either end is out of min/max bounds', async () => {
    const onUpdate = vi.fn()
    const onChange = vi.fn()
    const { host, unmount } = mountPicker({
      modelValue: ['2025-01-01', '2025-01-10'],
      min: '2025-01-01',
      max: '2025-01-31',
      'onUpdate:modelValue': onUpdate,
      onChange,
    })

    const input = host.querySelector('input')!
    await typeAndBlur(input, '2025-01-05 to 2025-02-15')

    expect(input.value).toBe('2025-01-01 to 2025-01-10')
    expect(onUpdate).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalled()
    unmount()
  })
})
