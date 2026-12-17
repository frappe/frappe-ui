// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { createLowlight } from 'lowlight'
import { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import {
  COMMON_LANGUAGE_LOADERS,
  listEditorLanguages,
  loadLowlightLanguage,
  resolveLanguageName,
} from './lowlight-languages'
import { ExtendedCodeBlock } from '../code-block/code-block'
import { tryMarkdownSlice } from '../content-paste/paste-markdown-utils'

describe('lowlight-languages', () => {
  it('lists all common languages and the html alias even before any grammar is loaded', () => {
    const lowlight = createLowlight()
    expect(lowlight.listLanguages()).toEqual([])

    const list = listEditorLanguages(lowlight)
    expect(list.length).toBe(Object.keys(COMMON_LANGUAGE_LOADERS).length + 1)
    expect(list).toContainEqual({ label: 'python', value: 'python' })
    expect(list).toContainEqual({ label: 'html', value: 'xml' })
    expect(list.filter((l) => l.label === 'html')).toHaveLength(1)
  })

  it('resolves aliases and lazily registers grammars once', async () => {
    const lowlight = createLowlight()
    expect(resolveLanguageName('py')).toBe('python')
    expect(resolveLanguageName('HTML')).toBe('xml')

    const first = await loadLowlightLanguage(lowlight, 'py')
    const second = await loadLowlightLanguage(lowlight, 'python')

    expect(first).toBe(true)
    expect(second).toBe(false)
    expect(lowlight.registered('python')).toBe(true)
  })

  it('lazily highlights a code block once its grammar loads', async () => {
    const editor = new Editor({
      extensions: [Document, Paragraph, Text, ExtendedCodeBlock],
      content: '<pre><code class="language-python">def hi():\n  return 1</code></pre>',
    })

    try {
      await loadLowlightLanguage(
        ExtendedCodeBlock.options.lowlight,
        'python',
      )
      await new Promise((r) => setTimeout(r, 0))

      const html = editor.view.dom.innerHTML
      expect(html).toContain('hljs-keyword')
    } finally {
      editor.destroy()
    }
  })

  it('lazily renders markdown paste slices without eager marked', async () => {
    const editor = new Editor({
      extensions: [Document, Paragraph, Text],
    })
    try {
      expect(await tryMarkdownSlice('plain text', editor.schema)).toBeNull()
      const slice = await tryMarkdownSlice('**bold** text', editor.schema)
      expect(slice).not.toBeNull()
      expect(slice!.content.textBetween(0, slice!.content.size)).toBe('bold text')
    } finally {
      editor.destroy()
    }
  })
})
