/**
 * The shared ProseMirror plugin for media (image/video) drop + paste handling
 * and intrinsic-dimension back-fill.
 *
 * Both image and video extensions register this from `addProseMirrorPlugins`,
 * differing only via the injected {@link MediaUploadConfig} (node name, MIME
 * filter, dimension probe). Drop is handled under `handleDOMEvents.drop`; paste
 * is handled under `props.handlePaste` (NOT `handleDOMEvents.paste`), per the
 * conventions §1.6 contract.
 */
import { Plugin } from '@tiptap/pm/state'
import { isHistoryTransaction } from '@tiptap/pm/history'
import type { Transaction, EditorState } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'
import type { Editor } from '@tiptap/core'
import { dispatchIfAlive } from '#molecules/editor/extensions/shared/node-view.ts'
import { isRemoteChange } from '#molecules/editor/extensions/shared/collaboration.ts'
import { resolveUploadOptions } from '#molecules/editor/extensions/shared/media-upload-engine.ts'
import type {
  MediaUploadConfig,
  MediaUploadEngine,
  MediaUploadOptions,
} from '#molecules/editor/extensions/shared/media-upload-types.ts'

/** Bridge to read the live extension `editor`/`options` at event time. */
export interface MediaPluginHost {
  editor: Editor | null
  options: Partial<MediaUploadOptions>
}

/** Pull matching `File`s out of a clipboard/drag `DataTransfer`. */
function collectFiles(
  dataTransfer: DataTransfer | null | undefined,
  accept: RegExp,
): File[] {
  const items = dataTransfer?.items
  if (!items || items.length === 0) return []
  const files: File[] = []
  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    if (item.kind === 'file' && accept.test(item.type)) {
      const file = item.getAsFile()
      if (file) files.push(file)
    }
  }
  return files
}

/** Whether a transaction loads content or undoes/redoes, not a person's edit. */
function isLoadOrUndo(transaction: Transaction): boolean {
  // A transaction another plugin appends (TrailingNode, ListJoin) carries no
  // meta of its own. ProseMirror tags it with the root transaction that
  // caused it, so ask that one too.
  const root = transaction.getMeta('appendedTransaction') as
    | Transaction
    | undefined
  return [transaction, root].some(
    (tr) => tr && (tr.getMeta('preventUpdate') || isHistoryTransaction(tr)),
  )
}

/**
 * Build the drop + paste + dimension-back-fill plugin for one media node type.
 *
 * @param engine The media upload engine for this node type.
 * @param config The per-node config (node name, accept filter, probe).
 * @param host Live accessor for the extension's `editor`/`options`.
 */
export function createMediaPlugin(
  engine: MediaUploadEngine,
  config: MediaUploadConfig,
  host: MediaPluginHost,
): Plugin {
  const resolve = (): MediaUploadOptions =>
    resolveUploadOptions({ ...host.options, editor: host.editor })

  return new Plugin({
    props: {
      // NOTE: drop is NOT handled here. The single drop pipeline lives in the
      // `MediaDrop` extension (`media-drop-extension.ts`), which routes a whole
      // drop by type/count. This per-node plugin owns only paste + the
      // intrinsic-dimension back-fill below.
      handlePaste: (_view: EditorView, event: ClipboardEvent): boolean => {
        const editor = host.editor
        const options = resolve()
        if (!editor || !options.uploadFunction) return false
        const files = collectFiles(event.clipboardData, config.accept)
        if (files.length === 0) return false

        event.preventDefault()
        void engine.processMultiple(files, editor, null, options)
        return true
      },
    },

    /**
     * Back-fill width/height onto every media node that has a `src` but no
     * dimensions and is not loading, after the person's own edit. This heals
     * new and stored media alike. Loaded content, a collaborator's change and
     * undo/redo write nothing, so opening or watching a document never
     * changes it. The write is kept out of undo history, so Ctrl+Z reverts
     * the person's edit.
     */
    appendTransaction(
      transactions: readonly Transaction[],
      _oldState: EditorState,
      newState: EditorState,
    ): Transaction | null {
      if (!transactions.some((tr) => tr.docChanged)) return null
      if (isRemoteChange(transactions, newState)) return null
      if (transactions.some(isLoadOrUndo)) return null

      const pending: number[] = []
      newState.doc.descendants((node, pos) => {
        if (
          node.type.name === config.nodeName &&
          node.attrs.src &&
          (!node.attrs.width || !node.attrs.height) &&
          !node.attrs.loading
        ) {
          pending.push(pos)
        }
      })
      if (pending.length === 0) return null

      const editor = host.editor
      if (!editor) return null
      pending.forEach((pos) => {
        const node = newState.doc.nodeAt(pos)
        const src = node?.attrs.src as string | undefined
        if (!src) return
        void config
          .probeDimensions(src)
          .then((dims) => {
            const view = editor.view
            const live = view.state.doc.nodeAt(pos)
            if (!live || live.type.name !== config.nodeName) return
            if (live.attrs.src !== src) return
            if (live.attrs.width != null && live.attrs.height != null) return
            dispatchIfAlive(
              view,
              view.state.tr
                .setNodeMarkup(pos, undefined, {
                  ...live.attrs,
                  width: live.attrs.width ?? dims.width,
                  height: live.attrs.height ?? dims.height,
                })
                .setMeta('addToHistory', false),
            )
          })
          .catch(() => {
            /* best-effort dimension back-fill */
          })
      })

      return null
    },
  })
}
