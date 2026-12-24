/**
 * @vitest-environment jsdom
 */

import { describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h, ref } from 'vue'
import ScrollBar from './ScrollBar.vue'

vi.mock('reka-ui', () => {
  const passthrough = (name: string) =>
    defineComponent({
      name,
      setup(_, { attrs, slots }) {
        return () => h('div', attrs, slots.default?.())
      },
    })

  return {
    ScrollAreaScrollbar: passthrough('ScrollAreaScrollbar'),
    ScrollAreaThumb: passthrough('ScrollAreaThumb'),
    injectScrollAreaRootContext: () => ({
      viewport: ref(null),
      scrollbarY: ref(null),
      scrollbarX: ref(null),
    }),
  }
})

describe('ScrollBar', () => {
  it('uses a semantic surface token instead of raw gray classes for the thumb', () => {
    const host = document.createElement('div')
    const app = createApp(ScrollBar)
    app.mount(host)

    const thumb = host.querySelector('[data-slot="scroll-area-thumb"]')
    expect(thumb).not.toBeNull()
    expect(thumb?.className).toContain('bg-surface-gray-5')
    expect(thumb?.className).not.toContain('bg-gray-400')
    expect(thumb?.className).not.toContain('dark:bg-gray-700')

    app.unmount()
  })
})
