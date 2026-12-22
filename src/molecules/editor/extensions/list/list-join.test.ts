/**
 * @vitest-environment jsdom
 */
import { describe, it, expect, vi, afterEach } from 'vitest'
import { Editor, Extension } from '@tiptap/core'
import { closeHistory } from '@tiptap/pm/history'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { OrderedList } from '@tiptap/extension-list'
import { ref, nextTick, createApp, defineComponent } from 'vue'
import { RichTextKit } from '../../kits'
import { ContentPaste, Markdown, StarterKit } from '../../extensions'
import { useEditor } from '../../useEditor'
import { ListJoin } from './list-join'

const openEditors: Editor[] = []
const openApps: Array<ReturnType<typeof createApp>> = []

afterEach(() => {
  while (openEditors.length) openEditors.pop()?.destroy()
  while (openApps.length) openApps.pop()?.unmount()
})

/** Mount `useEditor` the way a consumer does, without rendering EditorContent. */
function mountUseEditor(
  content: ReturnType<typeof ref<string>>,
  options: Record<string, unknown> = {},
) {
  let editor: ReturnType<typeof useEditor> | null = null
  const app = createApp(
    defineComponent({
      setup() {
        editor = useEditor({ content, extensions: [StarterKit], ...options })
        return () => null
      },
    }),
  )
  app.mount(document.createElement('div'))
  openApps.push(app)
  return editor!
}

function makeEditor(options: ConstructorParameters<typeof Editor>[0] = {}) {
  const editor = new Editor(options)
  openEditors.push(editor)
  return editor
}

function editorWith(content: string) {
  return makeEditor({ extensions: [StarterKit], content })
}

/** Position just inside the first empty top-level paragraph. */
function emptyParagraphPos(editor: Editor): number {
  let found = -1
  editor.state.doc.forEach((node, offset) => {
    if (
      found === -1 &&
      node.type.name === 'paragraph' &&
      node.content.size === 0
    )
      found = offset
  })
  return found + 1
}

/** Delete the first empty top-level paragraph, as a hand edit would. */
function deleteEmptyParagraph(editor: Editor) {
  const pos = emptyParagraphPos(editor)
  editor.commands.deleteRange({ from: pos - 1, to: pos + 1 })
}

/** Put the cursor `offset` characters into the text node that reads `text`. */
function setCursorIn(editor: Editor, text: string, offset = text.length) {
  let start = -1
  editor.state.doc.descendants((node, pos) => {
    if (node.isText && node.text === text) start = pos
  })
  editor.commands.setTextSelection(start + offset)
}

function pressKey(editor: Editor, key: string) {
  const event = new KeyboardEvent('keydown', { key })
  editor.view.someProp('handleKeyDown', (handle) => handle(editor.view, event))
}

/** Fire a paste event at the editor, so its own paste handling runs. */
function paste(editor: Editor, data: Record<string, string>) {
  const event = new Event('paste', { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'clipboardData', {
    value: {
      files: [],
      items: [],
      getData: (type: string) => data[type] ?? '',
    },
  })
  editor.view.dom.dispatchEvent(event)
}

/** Start a new undo step, as a pause in typing does. */
function closeUndoStep(editor: Editor) {
  editor.view.dispatch(closeHistory(editor.state.tr))
}

/** The top-level blocks as short strings: `ol(a|b)` or `p(text)`. */
function outline(editor: Editor): string[] {
  const names: Record<string, string> = {
    orderedList: 'ol',
    bulletList: 'ul',
    taskList: 'tl',
    paragraph: 'p',
  }
  const blocks: string[] = []
  editor.state.doc.forEach((node) => {
    const texts: string[] = []
    node.descendants((child) => {
      if (child.isTextblock) texts.push(child.textContent)
    })
    const text = node.isTextblock ? node.textContent : texts.join('|')
    blocks.push(`${names[node.type.name] ?? node.type.name}(${text})`)
  })
  return blocks
}

const splitLists = '<ol><li><p>a</p></li></ol><ol><li><p>b</p></li></ol>'

describe('ListJoin', () => {
  it('merges two adjacent ordered lists so numbering continues', () => {
    const editor = editorWith(
      '<ol><li><p>hello</p></li></ol><p></p><ol><li><p>world</p></li></ol>',
    )
    // Deleting the paragraph between the lists leaves them touching.
    const pos = emptyParagraphPos(editor)
    editor.commands.deleteRange({ from: pos - 1, to: pos + 1 })

    const lists = editor
      .getJSON()
      .content!.filter((n) => n.type === 'orderedList')
    expect(lists).toHaveLength(1)
    expect(lists[0].content).toHaveLength(2)
  })

  it('merges adjacent bullet lists', () => {
    const editor = editorWith(
      '<ul><li><p>a</p></li></ul><p></p><ul><li><p>b</p></li></ul>',
    )
    const pos = emptyParagraphPos(editor)
    editor.commands.deleteRange({ from: pos - 1, to: pos + 1 })

    const lists = editor
      .getJSON()
      .content!.filter((n) => n.type === 'bulletList')
    expect(lists).toHaveLength(1)
    expect(lists[0].content).toHaveLength(2)
  })

  it('leaves lists of different kinds alone', () => {
    const editor = editorWith(
      '<ol><li><p>a</p></li></ol><p></p><ul><li><p>b</p></li></ul>',
    )
    const pos = emptyParagraphPos(editor)
    editor.commands.deleteRange({ from: pos - 1, to: pos + 1 })

    const types = editor.getJSON().content!.map((n) => n.type)
    expect(types).toContain('orderedList')
    expect(types).toContain('bulletList')
  })

  it('keeps a list that was deliberately renumbered separate', () => {
    const editor = editorWith(
      '<ol><li><p>a</p></li></ol><p></p><ol start="7"><li><p>b</p></li></ol>',
    )
    const pos = emptyParagraphPos(editor)
    editor.commands.deleteRange({ from: pos - 1, to: pos + 1 })

    const lists = editor
      .getJSON()
      .content!.filter((n) => n.type === 'orderedList')
    expect(lists).toHaveLength(2)
    expect(lists[1].attrs!.start).toBe(7)
  })

  it('keeps a list with its own marker style separate', () => {
    const editor = editorWith(
      '<ol><li><p>a</p></li></ol><p></p><ol type="a"><li><p>b</p></li></ol>',
    )
    const pos = emptyParagraphPos(editor)
    editor.commands.deleteRange({ from: pos - 1, to: pos + 1 })

    const lists = editor
      .getJSON()
      .content!.filter((n) => n.type === 'orderedList')
    expect(lists).toHaveLength(2)
    expect(lists[1].attrs!.type).toBe('a')
  })

  it('merges with the lists on both sides when a paragraph becomes a list', () => {
    const editor = editorWith(
      '<ol><li><p>a</p></li></ol><p>b</p><ol><li><p>c</p></li></ol><p>x</p>',
    )
    setCursorIn(editor, 'b')
    editor.commands.wrapInList('orderedList')
    expect(outline(editor)).toEqual(['ol(a|b|c)', 'p(x)'])
  })

  it('merges when Backspace removes the empty paragraph between lists', () => {
    const editor = editorWith(
      '<ol><li><p>a</p></li></ol><p></p><ol><li><p>b</p></li></ol><p>x</p>',
    )
    editor.commands.setTextSelection(emptyParagraphPos(editor))
    pressKey(editor, 'Backspace')
    expect(outline(editor)).toEqual(['ol(a|b)', 'p(x)'])
  })

  it('merges when an edit turns a list into the kind of the next one', () => {
    // The rest of the bullet list becomes numbered items. No step touches the
    // boundary after it, but the edit still brought `d` next to `c`.
    const editor = editorWith(
      '<ol><li><p>a</p></li></ol><ul><li><p>b</p></li><li><p>c</p></li></ul>' +
        '<ol><li><p>d</p></li></ol><p>x</p>',
    )
    setCursorIn(editor, 'a')
    const from = editor.state.selection.from
    setCursorIn(editor, 'b')
    editor.commands.deleteRange({ from, to: editor.state.selection.from })
    expect(outline(editor)).toEqual(['ol(a|c|d)', 'p(x)'])
  })

  it('keeps the merge at the edit when an app refuses one further away', () => {
    // Suite's Writer refuses follow-up changes away from the user's own edit.
    const KeepLast = Extension.create({
      name: 'keepLast',
      addProseMirrorPlugins: () => [
        new Plugin({
          filterTransaction: (tr) =>
            tr.doc.child(tr.doc.childCount - 2).textContent === 'last',
        }),
      ],
    })
    const content =
      '<ol><li><p>one</p><ul><li><p>sub</p></li></ul></li></ol><ul><li><p>red</p></li><li><p>blue</p><ol><li><p>in</p></li></ol></li></ul><ol><li><p>last</p></li></ol><p>end</p>'
    const results = [[StarterKit], [StarterKit, KeepLast]].map((extensions) => {
      const editor = makeEditor({ extensions, content })
      setCursorIn(editor, 'sub', 0)
      const from = editor.state.selection.from
      setCursorIn(editor, 'blue', 0)
      const to = editor.state.selection.from
      editor.commands.setTextSelection({ from, to })
      pressKey(editor, 'Enter')
      return outline(editor)
    })
    expect(results).toEqual([
      ['ol(one|blue|in|last)', 'p(end)'],
      ['ol(one|blue|in)', 'ol(last)', 'p(end)'],
    ])
  })

  it('merges a list that a range edit splits', () => {
    const editor = editorWith(
      '<ul><li><p>x</p><ol><li><p>a</p></li><li><p>b</p></li><li><p>c</p></li></ol></li></ul>',
    )
    setCursorIn(editor, 'a')
    const from = editor.state.selection.from
    setCursorIn(editor, 'b')
    editor.commands.setTextSelection({ from, to: editor.state.selection.from })
    pressKey(editor, 'Enter')
    let nested = 0
    editor.state.doc.descendants((node) => {
      if (node.type.name === 'orderedList') nested++
    })
    expect(nested).toBe(1)
  })

  it('carries a non-default start across a split', () => {
    const editor = editorWith(
      '<ol start="5"><li><p>a</p></li><li><p>b</p></li><li><p>c</p></li></ol>',
    )
    let bPos = -1
    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === 'b') bPos = pos
    })
    editor.commands.setTextSelection(bPos + 1)
    editor.commands.deleteRange({ from: bPos, to: bPos + 1 })
    editor.commands.liftListItem('listItem')
    // Remove the paragraph the lifted item left behind.
    const pos = emptyParagraphPos(editor)
    editor.commands.deleteRange({ from: pos - 1, to: pos + 1 })

    const lists = editor
      .getJSON()
      .content!.filter((n) => n.type === 'orderedList')
    expect(lists).toHaveLength(1)
    expect(lists[0].attrs!.start).toBe(5)
    expect(lists[0].content).toHaveLength(2)
  })

  it('leaves a document that arrives already split as it is', () => {
    const onTransaction = vi.fn()
    const editor = makeEditor({
      extensions: [StarterKit],
      content: `${splitLists}<p>x</p>`,
      onTransaction,
    })
    expect(outline(editor)).toEqual(['ol(a)', 'ol(b)', 'p(x)'])
    expect(onTransaction).not.toHaveBeenCalled()

    // Edits elsewhere and inside the lists do not join them either.
    setCursorIn(editor, 'x')
    editor.commands.insertContent('1')
    setCursorIn(editor, 'a')
    editor.commands.insertContent('2')
    setCursorIn(editor, 'b', 0)
    editor.commands.insertContent('3')
    expect(outline(editor)).toEqual(['ol(a2)', 'ol(3b)', 'p(x1)'])
  })

  it('leaves adjacent lists inside inserted content as they are', () => {
    const editor = editorWith('<p>x</p>')
    editor.commands.setContent(`${splitLists}<p></p>`)
    expect(outline(editor)).toEqual(['ol(a)', 'ol(b)', 'p()'])

    // Only the boundary with the list that was already there joins.
    editor
      .chain()
      .setTextSelection(emptyParagraphPos(editor))
      .insertContent(
        '<ol><li><p>c</p></li></ol><ol><li><p>d</p></li></ol><p>y</p>',
      )
      .run()
    expect(outline(editor)).toEqual(['ol(a)', 'ol(b|c)', 'ol(d)', 'p(y)'])
  })

  it('repairs an unmounted editor through the command', () => {
    // `useEditor` builds with `element: null`, so there is no view — and until
    // it mounts, no ProseMirror plugins either. The command is the only path.
    const editor = makeEditor({
      extensions: [StarterKit],
      element: null,
      content: '<ol><li><p>a</p></li></ol><ol><li><p>b</p></li></ol>',
    })
    expect(editor.state.plugins).toHaveLength(0)

    editor.commands.joinAdjacentLists()

    const lists = editor
      .getJSON()
      .content!.filter((n) => n.type === 'orderedList')
    expect(lists).toHaveLength(1)
    expect(lists[0].content).toHaveLength(2)
  })

  it('reports nothing to do when the document has no split list', () => {
    const editor = makeEditor({
      extensions: [StarterKit],
      element: null,
      content: '<ol><li><p>a</p></li></ol>',
    })
    expect(editor.commands.joinAdjacentLists()).toBe(false)
  })

  it('leaves split lists alone in useEditor, at construction and on an external write', async () => {
    const content = ref(splitLists)
    const onTransaction = vi.fn()
    const editor = mountUseEditor(content, { onTransaction })
    expect(editor.value!.getHTML()).toBe(splitLists)
    expect(onTransaction).not.toHaveBeenCalled()

    const next = `<p>start</p>${splitLists}`
    content.value = next
    await nextTick()
    expect(editor.value!.getHTML()).toBe(next)
    // One transaction for the write itself, and none after it.
    expect(onTransaction).toHaveBeenCalledTimes(1)
  })

  it('leaves a remote collaboration change to the peer that made it', () => {
    // Stand-in for y-prosemirror's plugin: the real one is pulled in by a
    // consumer's Collaboration extension, so it cannot be imported here.
    const ySyncKey = new PluginKey('y-sync')
    const YSync = Extension.create({
      name: 'ySyncStandIn',
      addProseMirrorPlugins: () => [new Plugin({ key: ySyncKey })],
    })
    const editor = makeEditor({
      extensions: [StarterKit.configure({ listJoin: false }), ListJoin, YSync],
      content:
        '<ol><li><p>a</p></li></ol><p></p><ol><li><p>b</p></li></ol><p></p><ol><li><p>c</p></li></ol><p>x</p>',
    })

    // A remote peer deletes the first empty paragraph.
    const pos = emptyParagraphPos(editor)
    editor.view.dispatch(
      editor.state.tr
        .delete(pos - 1, pos + 1)
        .setMeta(ySyncKey, { isChangeOrigin: true }),
    )
    // Untouched: that peer's own join replicates on its own.
    expect(outline(editor)).toEqual(['ol(a)', 'ol(b)', 'p()', 'ol(c)', 'p(x)'])

    // A local edit still joins.
    deleteEmptyParagraph(editor)
    expect(outline(editor)).toEqual(['ol(a)', 'ol(b|c)', 'p(x)'])
  })

  it('can be turned off through the kit', () => {
    const editor = makeEditor({
      extensions: [StarterKit.configure({ listJoin: false })],
      content:
        '<ol><li><p>a</p></li></ol><p></p><ol><li><p>b</p></li></ol><p>x</p>',
    })
    deleteEmptyParagraph(editor)
    expect(outline(editor)).toEqual(['ol(a)', 'ol(b)', 'p(x)'])
  })

  it('leaves the document alone when the command is only probed', () => {
    const editor = makeEditor({
      extensions: [StarterKit],
      element: null,
      content: '<ol><li><p>a</p></li></ol><ol><li><p>b</p></li></ol>',
    })
    expect(editor.can().joinAdjacentLists()).toBe(true)
    // A probe shares its transaction with the rest of a can().chain(), so it
    // must not join: later commands would be tested against the merged doc.
    expect(
      editor.getJSON().content!.filter((n) => n.type === 'orderedList'),
    ).toHaveLength(2)
  })

  it('sets no metadata of its own, so it composes in a chain', () => {
    const editor = editorWith(
      '<p>keep</p><ol><li><p>a</p></li></ol><p>gone</p><ol><li><p>b</p></li></ol>',
    )
    // Settle TrailingNode first: it appends its paragraph on the first
    // transaction, and undo does not take that back out.
    editor.view.dispatch(editor.state.tr)
    const before = editor.getJSON()
    const onUpdate = vi.fn()
    editor.on('update', onUpdate)

    // Delete the paragraph between the lists and join, in one chain.
    let from = -1
    editor.state.doc.descendants((node, pos) => {
      if (node.isText && node.text === 'gone') from = pos
    })
    editor
      .chain()
      .deleteRange({ from: from - 1, to: from + 5 })
      .joinAdjacentLists()
      .run()

    // The chain is the user's edit: it reports an update and takes one undo.
    expect(onUpdate).toHaveBeenCalledTimes(1)
    editor.commands.undo()
    expect(editor.getJSON()).toEqual(before)
  })

  it('merges list nodes whose attributes are deep-equal objects', () => {
    const ListWithObjectAttr = OrderedList.extend({
      addAttributes() {
        return {
          ...this.parent?.(),
          meta: {
            default: null,
            parseHTML: (element: HTMLElement) => {
              const raw = element.getAttribute('data-meta')
              return raw ? JSON.parse(raw) : null
            },
            renderHTML: (attributes: { meta?: unknown }) =>
              attributes.meta
                ? { 'data-meta': JSON.stringify(attributes.meta) }
                : {},
          },
        }
      },
    })
    const list = '<ol data-meta=\'{"a":1}\'><li><p>x</p></li></ol>'
    const editor = makeEditor({
      extensions: [
        StarterKit.configure({ orderedList: false }),
        ListWithObjectAttr,
      ],
      element: null,
      content: list + list,
    })
    editor.commands.joinAdjacentLists()

    const lists = editor
      .getJSON()
      .content!.filter((n) => n.type === 'orderedList')
    expect(lists).toHaveLength(1)
    expect(lists[0].attrs!.meta).toEqual({ a: 1 })
  })

  it('finds list nodes by their schema group, not by name', () => {
    const editor = editorWith('<p>x</p>')
    const groupOf = (name: string) =>
      String(editor.schema.nodes[name].spec.group ?? '').split(' ')
    expect(groupOf('orderedList')).toContain('list')
    expect(groupOf('bulletList')).toContain('list')
    expect(groupOf('paragraph')).not.toContain('list')
  })

  it('merges task lists, which only RichTextKit enables', () => {
    const taskList = (text: string) =>
      `<ul data-type="taskList"><li data-type="taskItem" data-checked="false"><p>${text}</p></li></ul>`
    const editor = makeEditor({
      extensions: [RichTextKit],
      content: `${taskList('a')}<p></p>${taskList('b')}`,
    })
    deleteEmptyParagraph(editor)
    const lists = editor.getJSON().content!.filter((n) => n.type === 'taskList')
    expect(lists).toHaveLength(1)
    expect(lists[0].content).toHaveLength(2)
  })

  it('reverts the join and the edit together on a single undo', () => {
    const editor = editorWith(
      '<ol><li><p>a</p></li></ol><p></p><ol><li><p>b</p></li></ol>',
    )
    const pos = emptyParagraphPos(editor)
    editor.commands.deleteRange({ from: pos - 1, to: pos + 1 })
    expect(
      editor.getJSON().content!.filter((n) => n.type === 'orderedList'),
    ).toHaveLength(1)

    // One undo, not two: the join rides on the user's own history entry.
    editor.commands.undo()
    const lists = editor
      .getJSON()
      .content!.filter((n) => n.type === 'orderedList')
    expect(lists).toHaveLength(2)

    editor.commands.redo()
    expect(outline(editor)[0]).toBe('ol(a|b)')
  })

  it('merges nested lists inside a list item', () => {
    const editor = editorWith(
      '<ul><li><p>parent</p><ol><li><p>a</p></li></ol><p>gone</p><ol><li><p>b</p></li></ol></li></ul>',
    )
    setCursorIn(editor, 'gone', 0)
    const from = editor.state.selection.from
    editor.commands.deleteRange({ from: from - 1, to: from + 5 })

    let nested = 0
    editor.state.doc.descendants((node) => {
      if (node.type.name === 'orderedList') nested++
    })
    expect(nested).toBe(1)
  })
})

describe('pasted lists', () => {
  const extensions = [StarterKit, ContentPaste, Markdown]
  const pastes: Array<[string, Record<string, string>, string[]]> = [
    [
      'markdown, numbered',
      { 'text/plain': '1. a\n2. b\n\n1) c\n2) d\n\nafter' },
      ['ol(a|b)', 'ol(c|d)', 'p(after)'],
    ],
    [
      'markdown, bullets',
      { 'text/plain': '- a\n- b\n\n* c\n* d\n\nafter' },
      ['ul(a|b)', 'ul(c|d)', 'p(after)'],
    ],
    [
      'HTML',
      {
        'text/html':
          '<ol><li>a</li><li>b</li></ol><ol><li>c</li><li>d</li></ol><p>after</p>',
      },
      ['ol(a|b)', 'ol(c|d)', 'p(after)'],
    ],
    [
      'HTML with an image',
      {
        'text/html':
          '<ol><li>a</li><li>b</li></ol>\n<ol><li>c</li><li>d</li></ol>\n<p>after</p>\n<img src="/x.png">',
      },
      ['ol(a|b)', 'ol(c|d)', 'p(after)', 'p()'],
    ],
  ]

  it.each(pastes)('stay separate: %s', (_name, data, expected) => {
    const withImage = data['text/html']?.includes('<img')
    const editor = makeEditor({
      extensions: withImage ? [RichTextKit] : extensions,
      content: '<p></p>',
    })
    paste(editor, data)
    // Equal, not just two lists: the paste adds no empty paragraph.
    expect(outline(editor).slice(0, expected.length)).toEqual(expected)

    // Typing elsewhere, then on both sides of the gap.
    setCursorIn(editor, 'after')
    editor.view.dispatch(editor.state.tr.insertText('!'))
    setCursorIn(editor, 'b')
    editor.view.dispatch(editor.state.tr.insertText('1'))
    setCursorIn(editor, 'c', 0)
    editor.view.dispatch(editor.state.tr.insertText('2'))
    const [first, second] = outline(editor)
    expect(first).toMatch(/\(a\|b1\)$/)
    expect(second).toMatch(/\(2c\|d\)$/)

    // Undo brings both lists back after they were deleted together.
    closeUndoStep(editor)
    const saved = editor.getJSON()
    const lists = editor.state.doc.child(0).nodeSize
    editor.commands.deleteRange({
      from: 0,
      to: lists + editor.state.doc.child(1).nodeSize,
    })
    expect(outline(editor)[0]).toBe('p(after!)')
    editor.commands.undo()
    expect(editor.getJSON()).toEqual(saved)

    // Saving and reopening keeps them, as HTML and as JSON.
    for (const content of [editor.getHTML(), saved]) {
      const reopened = makeEditor({
        extensions: withImage ? [RichTextKit] : extensions,
        content,
      })
      expect(outline(reopened)).toEqual(outline(editor))
    }
  })

  it('add no empty paragraphs between blocks of pasted markdown', () => {
    const editor = makeEditor({ extensions, content: '<p></p>' })
    paste(editor, { 'text/plain': '# title\n\none\n\n- a\n- b\n\ntwo' })
    expect(outline(editor)).toEqual([
      'heading(title)',
      'p(one)',
      'ul(a|b)',
      'p(two)',
    ])
  })

  it('stay separate from a list they land beside', () => {
    const editor = makeEditor({
      extensions,
      content: '<ol><li><p>x</p></li></ol><p></p><p>y</p>',
    })
    editor.commands.setTextSelection(emptyParagraphPos(editor))
    paste(editor, { 'text/plain': '1. a\n2. b' })
    expect(outline(editor)).toEqual(['ol(x)', 'ol(a|b)', 'p(y)'])
  })

  it('merge when a hand edit brings one next to another list', () => {
    const editor = makeEditor({ extensions, content: '<p></p>' })
    paste(editor, {
      'text/plain': '1. a\n2. b\n\n1) c\n2) d\n\nx\n\n1. e',
    })
    expect(outline(editor).slice(0, 4)).toEqual([
      'ol(a|b)',
      'ol(c|d)',
      'p(x)',
      'ol(e)',
    ])
    const before = editor.getJSON()
    closeUndoStep(editor)

    setCursorIn(editor, 'x', 0)
    const from = editor.state.selection.from
    editor.commands.deleteRange({ from: from - 1, to: from + 2 })
    // `c|d` met `e`. The pasted gap before `c` was not part of the edit.
    expect(outline(editor).slice(0, 2)).toEqual(['ol(a|b)', 'ol(c|d|e)'])

    editor.commands.undo()
    expect(editor.getJSON()).toEqual(before)
  })
})
