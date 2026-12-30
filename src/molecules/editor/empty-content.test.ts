/**
 * @vitest-environment jsdom
 */
import { afterEach, describe, expect, it } from 'vitest'
import { createApp, h, ref } from 'vue'
import type { JSONContent } from '@tiptap/core'
import Editor from './Editor.vue'
import EditorContent from './EditorContent.vue'
import { StarterKit } from './extensions'
import { cleanupMounted, flush, registerCleanup } from './test-helpers'
import type { Editor as TiptapEditor } from './useEditor'

afterEach(cleanupMounted)

/** Mounts a controlled editor whose `v-model` the test can read and write. */
function mountControlled() {
  const content = ref<string | JSONContent | null | undefined>('')
  let editor: TiptapEditor | null = null
  const root = document.createElement('div')
  document.body.appendChild(root)
  const app = createApp({
    render: () =>
      h(
        Editor,
        {
          extensions: [StarterKit],
          modelValue: content.value,
          'onUpdate:modelValue': (value: typeof content.value) =>
            (content.value = value),
        },
        {
          default: ({ editor: e }: { editor: TiptapEditor | null }) => {
            editor = e
            return h(EditorContent, { editor: e })
          },
        },
      ),
  })
  app.mount(root)
  registerCleanup(() => {
    app.unmount()
    root.remove()
  })
  return { content, getEditor: () => editor! }
}

describe('an emptied editor', () => {
  it('gives an empty string, not an empty paragraph', async () => {
    const { content, getEditor } = mountControlled()
    await flush()

    const editor = getEditor()
    editor.commands.insertContent('Draft')
    await flush()
    expect(content.value).toBe('<p>Draft</p>')

    editor.commands.clearContent()
    await flush()
    expect(content.value).toBe('')
  })

  it('keeps the html of a document that still has text', async () => {
    const { content, getEditor } = mountControlled()
    await flush()

    const editor = getEditor()
    editor.commands.insertContent('Draft')
    editor.commands.insertContent('<p>Second paragraph</p>')
    await flush()

    expect(content.value).toBe('<p>Draft</p><p>Second paragraph</p>')
  })

  it('keeps an empty paragraph that is not the whole document', async () => {
    const { content, getEditor } = mountControlled()
    await flush()

    const editor = getEditor()
    editor.commands.insertContent('<p>Intro</p><p></p>')
    await flush()

    expect(content.value).toBe('<p>Intro</p><p></p>')
  })
})
