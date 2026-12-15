/**
 * @vitest-environment jsdom
 */

import { describe, expect, it, vi } from 'vitest'
import { buildIframeCommands } from './iframe-commands'
import { createIframePastePlugin } from './iframe-paste-handler'

function commandContext() {
  return {
    commands: {
      insertContent: vi.fn(() => true),
      setIframe: vi.fn(() => true),
    },
    editor: { view: { dom: { clientWidth: 800 } } },
  } as any
}

function pasteView() {
  const node = { attrs: {} }
  return {
    isDestroyed: false,
    dom: { clientWidth: 800 },
    dispatch: vi.fn(),
    state: {
      schema: {
        nodes: {
          iframe: {
            create: vi.fn((attrs) => ({ ...node, attrs })),
          },
        },
      },
      tr: {
        replaceSelectionWith: vi.fn(() => 'tr'),
      },
    },
  } as any
}

describe('iframe extension allowlist threading', () => {
  it('uses the configured allowlist in insert commands', () => {
    const commands = buildIframeCommands('iframe', ['example.com'])
    const allowed = commandContext()
    const blocked = commandContext()

    expect(commands.setIframe?.({ src: 'https://example.com/embed' })(allowed)).toBe(
      true,
    )
    expect(
      commands.setIframe?.({ src: 'https://youtube.com/watch?v=abc' })(blocked),
    ).toBe(false)
    expect(allowed.commands.insertContent).toHaveBeenCalled()
    expect(blocked.commands.insertContent).not.toHaveBeenCalled()
  })

  it('uses the configured allowlist in paste handling', () => {
    const plugin = createIframePastePlugin('iframe', ['example.com'])
    const view = pasteView()
    const event = {
      clipboardData: {
        getData: vi.fn((type: string) =>
          type === 'text/plain' ? 'https://youtube.com/watch?v=abc' : '',
        ),
      },
    } as any

    expect(plugin.props.handlePaste?.call(plugin, view, event, null as any)).toBe(
      false,
    )
    expect(view.dispatch).not.toHaveBeenCalled()
  })
})

describe('iframe paste handling', () => {
  function paste(data: { html?: string; text?: string }) {
    vi.useFakeTimers()
    const plugin = createIframePastePlugin('iframe')
    const view = pasteView()
    const event = {
      clipboardData: {
        getData: (type: string) =>
          (type === 'text/html' ? data.html : data.text) ?? '',
      },
    } as any
    const handled = plugin.props.handlePaste?.call(plugin, view, event, null as any)
    vi.useRealTimers()
    return { handled, view }
  }

  it('leaves a bare embeddable URL to paste as a link', () => {
    const { handled, view } = paste({
      text: 'https://docs.google.com/document/d/abc/edit',
    })

    expect(handled).toBe(false)
    expect(view.state.schema.nodes.iframe.create).not.toHaveBeenCalled()
    expect(view.dispatch).not.toHaveBeenCalled()
  })

  it('embeds a pasted iframe snippet', () => {
    const { handled, view } = paste({
      html: '<iframe src="https://www.youtube.com/embed/abc" width="560" height="315"></iframe>',
    })

    expect(handled).toBe(true)
    expect(view.state.schema.nodes.iframe.create).toHaveBeenCalledWith(
      expect.objectContaining({ src: 'https://www.youtube.com/embed/abc' }),
    )
    expect(view.dispatch).toHaveBeenCalled()
  })
})
