/**
 * @vitest-environment jsdom
 */

import { describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref, type Component } from 'vue'
import DateRangePicker from './DateRangePicker.vue'
import type { DateRangeValue } from './types'

function mountPicker(
  props: Record<string, unknown>,
  root: Component = DateRangePicker,
) {
  const host = document.createElement('div')
  document.body.appendChild(host)
  const app = createApp(root, props)
  app.mount(host)
  return {
    host,
    unmount: () => {
      app.unmount()
      host.remove()
    },
  }
}

// A parent with `v-model`, which can also set the value itself.
function mountBound(initial: DateRangeValue) {
  const model = ref<DateRangeValue>(initial)
  const onUpdate = vi.fn((value: DateRangeValue) => (model.value = value))
  const onChange = vi.fn()
  const { host, unmount } = mountPicker({}, () =>
    h(DateRangePicker, {
      modelValue: model.value,
      'onUpdate:modelValue': onUpdate,
      onChange,
    }),
  )
  const input = host.querySelector('input')!
  return { model, input, onUpdate, onChange, unmount }
}

async function typeAndBlur(input: HTMLInputElement, value: string) {
  input.focus()
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
  await nextTick()
  input.dispatchEvent(new FocusEvent('blur', { bubbles: true }))
  await nextTick()
}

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

describe('DateRangePicker value set by the parent after mount', () => {
  const first: DateRangeValue = ['2025-01-01', '2025-01-10']
  const second: DateRangeValue = ['2025-02-01', '2025-02-10']

  it('emits when the input is emptied', async () => {
    const { model, input, onUpdate, onChange, unmount } = mountBound([])
    model.value = first
    await nextTick()
    expect(input.value).toBe('2025-01-01 to 2025-01-10')

    await typeAndBlur(input, '')

    expect(onUpdate).toHaveBeenCalledExactlyOnceWith([])
    expect(onChange).toHaveBeenCalledExactlyOnceWith([])
    expect(input.value).toBe('')
    unmount()
  })

  it('emits when the earlier range is typed again', async () => {
    const { model, input, onUpdate, unmount } = mountBound(first)
    model.value = second
    await nextTick()

    await typeAndBlur(input, '2025-01-01 to 2025-01-10')

    expect(onUpdate).toHaveBeenCalledExactlyOnceWith(first)
    unmount()
  })

  it('does not emit on a blur with no edit', async () => {
    const { model, input, onUpdate, unmount } = mountBound([])
    model.value = first
    await nextTick()

    input.focus()
    input.dispatchEvent(new FocusEvent('blur', { bubbles: true }))
    await nextTick()

    expect(onUpdate).not.toHaveBeenCalled()
    unmount()
  })

  it.each<[DateRangeValue]>([[[]], [second]])(
    'shows the new range in a focused input with no edit, from %j',
    async (initial) => {
      const { model, input, onUpdate, unmount } = mountBound(initial)
      input.focus()
      model.value = first
      await nextTick()
      expect(input.value).toBe('2025-01-01 to 2025-01-10')

      input.dispatchEvent(new FocusEvent('blur', { bubbles: true }))
      await nextTick()

      expect(onUpdate).not.toHaveBeenCalled()
      expect(model.value).toEqual(first)
      unmount()
    },
  )

  it('keeps the text the user is typing', async () => {
    const { model, input, onUpdate, unmount } = mountBound([])
    input.focus()
    input.value = '2025-02-01 to 2025-02-10'
    input.dispatchEvent(new Event('input', { bubbles: true }))
    model.value = first
    await nextTick()
    expect(input.value).toBe('2025-02-01 to 2025-02-10')

    input.dispatchEvent(new FocusEvent('blur', { bubbles: true }))
    await nextTick()

    expect(onUpdate).toHaveBeenCalledExactlyOnceWith(second)
    unmount()
  })
})
