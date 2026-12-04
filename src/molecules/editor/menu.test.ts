/**
 * @vitest-environment jsdom
 */

import { describe, it, expect, vi } from 'vitest'
import { createApp, defineComponent, h, nextTick } from 'vue'
// At module scope rather than `await import('./index')` inside each test.
// `vi.mock` below is hoisted above imports either way, so the stubs still
// apply — but pulling the whole editor barrel is slow enough under coverage
// that the first test to do it was blowing the 5s per-test timeout on CI.
// Collection is where that cost belongs.
import * as editorMenu from './index'

const menuProps = vi.hoisted(() => ({
  bubble: [] as any[],
  floating: [] as any[],
}))
const fontColorPicker = vi.hoisted(() => ({ open: vi.fn() }))

vi.mock('./components/font-color/fontColorController', () => ({
  openFontColorPicker: fontColorPicker.open,
}))

// EditorBubbleMenu/EditorFloatingMenu import these from `@tiptap/vue-3/menus`
// (the real tiptap-v3 component source). Stub them as slot pass-throughs so the
// wrapper's item rendering can be asserted without tiptap's floating/portal behavior.
vi.mock('@tiptap/vue-3/menus', () => ({
  BubbleMenu: defineComponent({
    props: ['editor', 'options', 'shouldShow'],
    setup(props, { slots }) {
      menuProps.bubble.push(props)
      return () => h('div', { 'data-testid': 'bubble-menu' }, slots.default?.())
    },
  }),
  FloatingMenu: defineComponent({
    props: ['editor', 'options', 'shouldShow'],
    setup(props, { slots }) {
      menuProps.floating.push(props)
      return () =>
        h('div', { 'data-testid': 'floating-menu' }, slots.default?.())
    },
  }),
}))

function mount(component: any, props: Record<string, any>) {
  const root = document.createElement('div')
  createApp({ render: () => h(component, props) }).mount(root)
  return root
}

const DEFAULT_MARKS = ['bold', 'italic', 'strike', 'highlight', 'link']
const DEFAULT_NODES = [
  'paragraph',
  'heading',
  'bulletList',
  'orderedList',
  'blockquote',
  'horizontalRule',
  'image',
  'video',
  'table',
]
const DEFAULT_EXTENSIONS = ['textAlign', 'color']

function fakeEditor(
  schema: { marks?: string[]; nodes?: string[]; extensions?: string[] } = {},
) {
  const calls: string[] = []
  const toMap = (names: string[]) =>
    Object.fromEntries(names.map((name) => [name, {}]))
  const editor: any = {
    active: new Set(['bold']),
    commands: {
      openLinkEditor: vi.fn(),
      selectAndUploadImage: vi.fn(),
      selectAndUploadVideo: vi.fn(),
    },
    canRun: true,
    isActive: vi.fn((name: unknown) =>
      typeof name === 'string' ? editor.active.has(name) : false,
    ),
    can: () => ({ chain: () => chain }),
    chain: () => chain,
    schema: {
      marks: toMap(schema.marks ?? DEFAULT_MARKS),
      nodes: toMap(schema.nodes ?? DEFAULT_NODES),
    },
    extensionManager: {
      extensions: (schema.extensions ?? DEFAULT_EXTENSIONS).map((name) => ({
        name,
      })),
    },
  }
  const chain: any = new Proxy(
    {},
    {
      get(_target, prop: string) {
        return (...args: any[]) => {
          calls.push(`${prop}:${args.join(',')}`)
          if (prop === 'run') return editor.canRun
          return chain
        }
      },
    },
  )
  return { editor, calls }
}

describe('editor menu primitives and presets', () => {
  it('renders command items, separators, groups, active state, and disabled state in a fixed menu', async () => {
    const { EditorFixedMenu, Bold, Italic, HeadingGroup, Separator } =
      editorMenu
    const { editor, calls } = fakeEditor()
    editor.canRun = false

    const root = mount(EditorFixedMenu, {
      editor,
      items: [Bold, Separator, Italic, HeadingGroup],
    })

    expect(root.querySelector('[data-slot="fixed-menu"]')).toBeTruthy()
    expect(root.querySelector('[data-slot="menu-separator"]')).toBeTruthy()
    expect(
      root.querySelector('[aria-label="Bold"]')?.getAttribute('aria-pressed'),
    ).toBe('true')
    expect(
      (root.querySelector('[aria-label="Italic"]') as HTMLButtonElement)
        .disabled,
    ).toBe(true)
    // The group renders its label as text; its members render icons, so assert
    // them by aria-label rather than visible text.
    expect(root.textContent).toContain('Heading')
    expect(root.querySelector('[aria-label="Heading 2"]')).toBeTruthy()
  })

  it('re-reads disabled state when the editor view mounts', async () => {
    const { EditorFixedMenu, Italic } = editorMenu
    const { editor } = fakeEditor()
    const handlers: Record<string, Array<() => void>> = {}
    editor.on = (event: string, fn: () => void) =>
      (handlers[event] ??= []).push(fn)
    editor.off = vi.fn()
    // Before the view mounts no command can run.
    editor.canRun = false

    const root = mount(EditorFixedMenu, { editor, items: [Italic] })
    const italic = () =>
      root.querySelector('[aria-label="Italic"]') as HTMLButtonElement
    expect(italic().disabled).toBe(true)

    // Mounting dispatches no transaction; only the `mount` event says so.
    editor.canRun = true
    handlers.mount?.forEach((fn) => fn())
    await nextTick()
    expect(italic().disabled).toBe(false)
  })

  it('command item actions call the editor chain', async () => {
    const { EditorFixedMenu, Bold } = editorMenu
    const { editor, calls } = fakeEditor()

    const root = mount(EditorFixedMenu, { editor, items: [Bold] })
    calls.length = 0
    ;(root.querySelector('[aria-label="Bold"]') as HTMLButtonElement).click()

    expect(calls.join('|')).toContain('focus:|toggleBold:|run:')
  })

  it('uses the fixed menu size for its buttons', async () => {
    const { EditorFixedMenu, Bold } = editorMenu
    const { editor } = fakeEditor()

    const root = mount(EditorFixedMenu, { editor, items: [Bold], size: 'sm' })

    expect(root.querySelector('[aria-label="Bold"]')?.className).toContain(
      'h-7',
    )
  })

  it('hides items whose mark/node/extension is absent (self-pruning)', async () => {
    const { EditorFixedMenu, Bold, InsertTable, AlignLeft } = editorMenu
    // A trimmed editor: no table node, no textAlign extension.
    const { editor } = fakeEditor({ nodes: ['paragraph'], extensions: [] })

    const root = mount(EditorFixedMenu, {
      editor,
      items: [Bold, InsertTable, AlignLeft],
    })

    expect(root.querySelector('[aria-label="Bold"]')).toBeTruthy()
    expect(root.querySelector('[aria-label="Table"]')).toBeFalsy()
    expect(root.querySelector('[aria-label="Align Left"]')).toBeFalsy()
  })

  it('drops a group whose every item is unavailable', async () => {
    const { EditorFixedMenu, HeadingGroup } = editorMenu
    const { editor } = fakeEditor({ nodes: ['paragraph'] }) // no heading node

    const root = mount(EditorFixedMenu, { editor, items: [HeadingGroup] })

    expect(root.querySelector('[data-slot="menu-group"]')).toBeFalsy()
    expect(root.textContent).not.toContain('Heading 2')
  })

  it('collapses separators orphaned by pruning (no leading, doubled, or trailing dividers)', async () => {
    const { EditorFixedMenu, Bold, Italic, InsertTable, AlignLeft, Separator } =
      editorMenu
    // A trimmed editor: no table node, no textAlign extension — so the align and
    // table buttons (and the separators bracketing them) should be pruned.
    const { editor } = fakeEditor({
      nodes: ['paragraph', 'bold'],
      marks: ['bold', 'italic'],
      extensions: [],
    })

    const root = mount(EditorFixedMenu, {
      editor,
      // leading sep | Bold Italic | (align pruned) | (table pruned) | trailing sep
      items: [
        Separator,
        Bold,
        Italic,
        Separator,
        AlignLeft,
        Separator,
        InsertTable,
        Separator,
      ],
    })

    expect(root.querySelector('[aria-label="Bold"]')).toBeTruthy()
    expect(root.querySelector('[aria-label="Italic"]')).toBeTruthy()
    expect(root.querySelector('[aria-label="Align Left"]')).toBeFalsy()
    expect(root.querySelector('[aria-label="Table"]')).toBeFalsy()
    // Every authored separator here is orphaned once align/table prune away, so
    // none should survive.
    expect(root.querySelectorAll('[data-slot="menu-separator"]').length).toBe(0)
  })

  it('renders bubble and floating menus with the shared item shape', async () => {
    const { EditorBubbleMenu, EditorFloatingMenu, Bold } = editorMenu
    const { editor, calls } = fakeEditor()

    // Items render their icon (not label text), so assert the button by aria-label.
    expect(
      mount(EditorBubbleMenu, {
        editor,
        items: [Bold],
        options: {},
      }).querySelector('[aria-label="Bold"]'),
    ).toBeTruthy()
    expect(
      mount(EditorFloatingMenu, {
        editor,
        items: [Bold],
        options: {},
      }).querySelector('[aria-label="Bold"]'),
    ).toBeTruthy()
  })

  it('mirrors only the undo and redo buttons on an RTL page', () => {
    const { EditorBubbleMenu, Undo, Redo, Bold } = editorMenu
    const { editor } = fakeEditor()
    editor.can = () => ({ undo: () => true, redo: () => true })
    const root = mount(EditorBubbleMenu, {
      editor,
      items: [Undo, Redo, Bold],
      options: {},
    })
    const mirrored = (label: string) =>
      root
        .querySelector(`[aria-label="${label}"]`)!
        .classList.contains('rtl:-scale-x-100')

    expect([Undo.icon, Redo.icon]).toEqual(['lucide-undo-2', 'lucide-redo-2'])
    expect(mirrored('Undo')).toBe(true)
    expect(mirrored('Redo')).toBe(true)
    expect(mirrored('Bold')).toBe(false)
  })

  it('passes shouldShow as a menu prop instead of nesting it in Floating UI options', async () => {
    const { EditorBubbleMenu, EditorFloatingMenu, Bold } = editorMenu
    const { editor } = fakeEditor()
    const shouldShow = vi.fn(() => false)

    mount(EditorBubbleMenu, {
      editor,
      items: [Bold],
      options: { shouldShow, placement: 'top' },
    })
    mount(EditorFloatingMenu, {
      editor,
      items: [Bold],
      options: { shouldShow, placement: 'bottom' },
    })

    expect(menuProps.bubble.at(-1).shouldShow).toBe(shouldShow)
    expect(menuProps.bubble.at(-1).options).toEqual({ placement: 'top' })
    expect(menuProps.floating.at(-1).shouldShow).toBe(shouldShow)
    expect(menuProps.floating.at(-1).options).toEqual({ placement: 'bottom' })
  })

  it('wires image, video, and link menu items through editor actions', async () => {
    const { EditorFixedMenu, InsertImage, InsertVideo, InsertLink } = editorMenu
    const { editor, calls } = fakeEditor()

    const root = mount(EditorFixedMenu, {
      editor,
      items: [InsertImage, InsertVideo, InsertLink],
    })

    ;(
      root.querySelector('[aria-label="Image / Gallery"]') as HTMLButtonElement
    ).click()
    ;(root.querySelector('[aria-label="Video"]') as HTMLButtonElement).click()
    ;(root.querySelector('[aria-label="Link"]') as HTMLButtonElement).click()

    expect(calls.join('|')).toContain('focus:|selectAndUploadImage:|run:')
    expect(calls.join('|')).toContain('focus:|selectAndUploadVideo:|run:')
    expect(editor.commands.openLinkEditor).toHaveBeenCalled()
  })

  it('opens the font color picker from the menu action with the trigger anchor', async () => {
    const { EditorFixedMenu, FontColor } = editorMenu
    const { editor } = fakeEditor({ extensions: ['namedColor'] })

    const root = mount(EditorFixedMenu, { editor, items: [FontColor] })
    const button = root.querySelector(
      '[aria-label="Font Color"]',
    ) as HTMLButtonElement
    button.click()

    expect(fontColorPicker.open).toHaveBeenCalledWith({
      editor,
      anchor: button,
    })
  })

  it('exports menu presets as plain arrays', async () => {
    const { commentToolbar, articleToolbar, minimalToolbar } = editorMenu

    expect(Array.isArray(commentToolbar)).toBe(true)
    expect(Array.isArray(articleToolbar)).toBe(true)
    expect(minimalToolbar.map((item: any) => item.label)).toEqual([
      'Bold',
      'Italic',
      'Link',
    ])
  })
})
