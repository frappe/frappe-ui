/**
 * @vitest-environment jsdom
 */

import { describe, expect, it } from 'vitest'
import { createApp, h } from 'vue'
import ButtonGroup from './ButtonGroup.vue'
import { Button } from '../Button'

function mount(children: () => unknown) {
  const host = document.createElement('div')
  const app = createApp({ render: () => h(ButtonGroup, null, children) })
  app.mount(host)
  return { host, unmount: () => app.unmount() }
}

describe('ButtonGroup', () => {
  it('renders a group around its children, adding no wrappers', () => {
    const { host, unmount } = mount(() => [
      h(Button, { label: 'Save' }),
      h(Button, { icon: 'lucide-chevron-down', 'aria-label': 'More' }),
    ])
    const group = host.firstElementChild!
    expect(group.getAttribute('role')).toBe('group')
    expect(group.getAttribute('data-slot')).toBe('button-group')
    expect(Array.from(group.children).map((c) => c.tagName)).toEqual([
      'BUTTON',
      'BUTTON',
    ])
    unmount()
  })

  it('passes attributes such as aria-label to the group', () => {
    const host = document.createElement('div')
    createApp({
      render: () =>
        h(ButtonGroup, { 'aria-label': 'Pages' }, () =>
          h(Button, { label: 'x' }),
        ),
    }).mount(host)
    expect(host.firstElementChild!.getAttribute('aria-label')).toBe('Pages')
  })
})
