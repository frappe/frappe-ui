/**
 * @vitest-environment jsdom
 */

import { describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import DatePicker from './DatePicker.vue'
import DateTimePicker from './DateTimePicker.vue'

describe.each([
  {
    name: 'DatePicker',
    component: DatePicker,
    first: '2025-01-01',
    second: '2025-02-01',
  },
  {
    name: 'DateTimePicker',
    component: DateTimePicker,
    first: '2025-01-01 10:00:00',
    second: '2025-01-01 11:30:00',
  },
])(
  '$name value set by the parent after mount',
  ({ component, first, second }) => {
    function mountBound(initial: string) {
      const model = ref(initial)
      const onUpdate = vi.fn((value: string) => (model.value = value))
      const onChange = vi.fn()
      const host = document.createElement('div')
      document.body.appendChild(host)
      const app = createApp({
        render: () =>
          h(component, {
            modelValue: model.value,
            'onUpdate:modelValue': onUpdate,
            onChange,
          }),
      })
      app.mount(host)
      return {
        model,
        input: host.querySelector('input')!,
        onUpdate,
        onChange,
        unmount: () => {
          app.unmount()
          host.remove()
        },
      }
    }

    async function blur(input: HTMLInputElement) {
      input.dispatchEvent(new FocusEvent('blur', { bubbles: true }))
      await nextTick()
    }

    it.each([second, ''])(
      'emits when the earlier value is typed again, after %j',
      async (next) => {
        const { model, input, onUpdate, onChange, unmount } = mountBound(first)
        model.value = next
        await nextTick()

        input.focus()
        input.value = first
        input.dispatchEvent(new Event('input', { bubbles: true }))
        await nextTick()
        await blur(input)

        expect(onUpdate).toHaveBeenCalledExactlyOnceWith(first)
        expect(onChange).toHaveBeenCalledExactlyOnceWith(first)
        unmount()
      },
    )

    it.each(['', second])(
      'shows the new value in a focused input with no edit, from %j',
      async (initial) => {
        const { model, input, onUpdate, unmount } = mountBound(initial)
        input.focus()
        model.value = first
        await nextTick()
        expect(input.value).toBe(first)

        await blur(input)

        expect(onUpdate).not.toHaveBeenCalled()
        expect(model.value).toBe(first)
        unmount()
      },
    )
  },
)
