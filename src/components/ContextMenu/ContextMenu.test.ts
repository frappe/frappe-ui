/**
 * @vitest-environment jsdom
 */

import { describe, expect, it, vi } from 'vitest'
import { createApp, defineComponent, h } from 'vue'
import ContextMenu from './ContextMenu.vue'

vi.mock('reka-ui', () => {
  const passthrough = (name: string) =>
    defineComponent({
      name,
      inheritAttrs: false,
      props: ['alignOffset', 'collisionPadding', 'sideOffset', 'open', 'to'],
      setup(props, { attrs, slots }) {
        return () =>
          h(
            'div',
            {
              'data-reka': name,
              'data-align-offset': props.alignOffset,
              'data-collision-padding': props.collisionPadding,
              'data-side-offset': props.sideOffset,
              ...attrs,
            },
            slots.default?.(),
          )
      },
    })

  return {
    ContextMenuRoot: passthrough('ContextMenuRoot'),
    ContextMenuTrigger: passthrough('ContextMenuTrigger'),
    ContextMenuPortal: passthrough('ContextMenuPortal'),
    ContextMenuContent: passthrough('ContextMenuContent'),
    ContextMenuItem: passthrough('ContextMenuItem'),
    ContextMenuLabel: passthrough('ContextMenuLabel'),
    ContextMenuSub: passthrough('ContextMenuSub'),
    ContextMenuSubTrigger: passthrough('ContextMenuSubTrigger'),
    ContextMenuSubContent: passthrough('ContextMenuSubContent'),
  }
})

describe('ContextMenu', () => {
  it('sets collisionPadding on content and aligns submenus with menu padding', () => {
    const host = document.createElement('div')
    const app = createApp(ContextMenu, {
      options: [
        {
          label: 'Move to tab',
          submenu: [{ label: 'Inbox' }],
        },
      ],
    })
    app.mount(host)

    const content = host.querySelector('[data-reka="ContextMenuContent"]')
    expect(content).not.toBeNull()
    expect(content?.getAttribute('data-collision-padding')).toBe('8')

    const subContent = host.querySelector('[data-reka="ContextMenuSubContent"]')
    expect(subContent).not.toBeNull()
    expect(subContent?.getAttribute('data-align-offset')).toBe('-6')
    expect(subContent?.getAttribute('data-collision-padding')).toBe('8')

    app.unmount()
  })
})
