/**
 * @vitest-environment jsdom
 */

import { describe, expect, it, vi } from 'vitest'
import {
  createApp,
  createCommentVNode,
  Fragment,
  h,
  nextTick,
  ref,
  shallowRef,
  type VNodeChild,
} from 'vue'
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRoot,
  DropdownMenuTrigger,
} from 'reka-ui'
import MenuRenderContentAsChild from './MenuRenderContentAsChild.vue'

describe('MenuRenderContentAsChild', () => {
  it('keeps the same focused element across attribute and content updates', async () => {
    const highlighted = ref(false)
    const label = ref('First')
    const parentClick = vi.fn()
    const itemClick = vi.fn()

    const host = document.createElement('div')
    document.body.appendChild(host)
    const app = createApp({
      render: () =>
        h(MenuRenderContentAsChild, {
          class: 'menu-parent',
          'data-highlighted': highlighted.value ? '' : undefined,
          onClick: parentClick,
          content: h(
            'button',
            { class: 'row', onClick: itemClick },
            label.value,
          ),
        }),
    })

    try {
      app.mount(host)

      const before = host.querySelector('button.row') as HTMLButtonElement
      expect(before).not.toBeNull()
      before.focus()
      expect(document.activeElement).toBe(before)
      expect(before.classList.contains('menu-parent')).toBe(true)
      expect(before.classList.contains('row')).toBe(true)
      expect(
        before.className.split(/\s+/).filter((name) => name === 'menu-parent'),
      ).toHaveLength(1)

      highlighted.value = true
      await nextTick()

      const after = host.querySelector('button.row') as HTMLButtonElement
      expect(after).toBe(before)
      expect(document.activeElement).toBe(before)
      expect(after.hasAttribute('data-highlighted')).toBe(true)

      highlighted.value = false
      await nextTick()
      expect(host.querySelector('button.row')).toBe(before)
      expect(after.hasAttribute('data-highlighted')).toBe(false)
      expect(document.activeElement).toBe(before)

      label.value = 'Second'
      await nextTick()
      expect(host.querySelector('button.row')).toBe(before)
      expect(after.textContent).toBe('Second')

      after.dispatchEvent(new MouseEvent('click', { bubbles: true }))
      expect(parentClick).toHaveBeenCalledOnce()
      expect(itemClick).toHaveBeenCalledOnce()
    } finally {
      app.unmount()
      host.remove()
    }
  })

  it('renders the first element from fragment content and ignores empty content', async () => {
    const content = shallowRef<VNodeChild>([
      createCommentVNode(),
      createCommentVNode(),
    ])
    const host = document.createElement('div')
    document.body.appendChild(host)
    const app = createApp({
      render: () =>
        h(MenuRenderContentAsChild, {
          content: content.value,
          'data-forwarded': 'yes',
        }),
    })

    try {
      app.mount(host)
      expect(host.querySelector('button')).toBeNull()

      content.value = h(Fragment, null, [
        createCommentVNode(),
        h('button', { class: 'first' }, 'First'),
        h('button', { class: 'second' }, 'Second'),
      ])
      await nextTick()

      const first = host.querySelector('button.first')
      expect(first?.getAttribute('data-forwarded')).toBe('yes')
      expect(host.querySelector('button.second')).toBeNull()

      content.value = createCommentVNode()
      await nextTick()
      expect(host.querySelector('button')).toBeNull()

      content.value = null
      await nextTick()
      expect(host.querySelector('button')).toBeNull()
    } finally {
      app.unmount()
      host.remove()
    }
  })

  it('keeps focus and Enter selection with a Reka menu item rendered as a child', async () => {
    const selected = vi.fn()
    const host = document.createElement('div')
    document.body.appendChild(host)
    const app = createApp({
      render: () =>
        h(DropdownMenuRoot, { defaultOpen: true, modal: false }, () => [
          h(DropdownMenuTrigger, { asChild: true }, () =>
            h('button', 'Open menu'),
          ),
          h(DropdownMenuContent, null, () =>
            h(DropdownMenuItem, { asChild: true, onSelect: selected }, () =>
              h(MenuRenderContentAsChild, {
                content: h('button', { class: 'reka-row' }, 'Select'),
              }),
            ),
          ),
        ]),
    })

    try {
      app.mount(host)
      await nextTick()

      const before = document.querySelector(
        'button.reka-row[role="menuitem"]',
      ) as HTMLButtonElement
      expect(before).not.toBeNull()
      before.focus()
      await nextTick()
      await nextTick()

      const after = document.querySelector(
        'button.reka-row[role="menuitem"]',
      ) as HTMLButtonElement
      expect(after).toBe(before)
      expect(document.activeElement).toBe(before)
      expect(after.hasAttribute('data-highlighted')).toBe(true)

      after.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
      )
      await nextTick()
      expect(selected).toHaveBeenCalledOnce()
    } finally {
      app.unmount()
      host.remove()
    }
  })
})
