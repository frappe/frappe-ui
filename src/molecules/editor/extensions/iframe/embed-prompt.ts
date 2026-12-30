import { getMarkRange } from '@tiptap/core'
import { TextSelection } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'
import { useFloatingPopup } from '#molecules/editor/composables/useFloatingPopup.ts'
import EmbedPrompt from './EmbedPrompt.vue'

/**
 * Offer to embed the link at the cursor, right after it was pasted. Embed
 * selects the link and calls `embed`, which replaces the selection. Escape, a
 * click outside or a keystroke in the editor closes the prompt and keeps the
 * link.
 */
export function openEmbedPrompt(view: EditorView, embed: () => void): void {
  const type = view.state.schema.marks.link
  if (view.isDestroyed || !type) return
  const { from } = view.state.selection
  const range = getMarkRange(view.state.doc.resolve(from), type)
  if (!range) return

  const popup = useFloatingPopup({
    anchor: view.dom,
    component: EmbedPrompt,
    closeOnAnchorPointerDown: true,
    virtualReference: {
      getBoundingClientRect: () => {
        const { left, top, bottom } = view.coordsAtPos(range.from)
        return new DOMRect(left, top, 0, bottom - top)
      },
    },
    floatingOptions: { placement: 'bottom-start' },
    props: {
      onEmbed: () => {
        popup.destroy()
        const { state } = view
        if (!getMarkRange(state.doc.resolve(range.to), type)) return
        view.dispatch(
          state.tr.setSelection(
            TextSelection.create(state.doc, range.from, range.to),
          ),
        )
        embed()
        view.focus()
      },
    },
  })

  const close = () => popup.destroy()
  view.dom.addEventListener('keydown', close)
  const destroy = popup.destroy
  popup.destroy = () => {
    view.dom.removeEventListener('keydown', close)
    destroy()
  }
}
