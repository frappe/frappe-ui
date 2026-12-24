import { Extension } from '@tiptap/core'
import type {
  Node as ProseMirrorNode,
  NodeType,
  Schema,
} from '@tiptap/pm/model'
import { isHistoryTransaction } from '@tiptap/pm/history'
import { Plugin, PluginKey, type Transaction } from '@tiptap/pm/state'
import { canJoin, Mapping } from '@tiptap/pm/transform'
import { isRemoteChange } from '#molecules/editor/extensions/shared/collaboration.ts'

const listTypeCache = new WeakMap<Schema, Set<NodeType>>()

/**
 * Every list node TipTap ships declares `group: 'block list'`, so reading the
 * group covers a consumer's own list node too, with no list of names to keep
 * in sync.
 */
function listTypesIn(schema: Schema): Set<NodeType> {
  // A schema is fixed for the life of an editor, so resolve it once instead of
  // on every doc-changing transaction.
  const cached = listTypeCache.get(schema)
  if (cached) return cached

  const types = new Set<NodeType>()
  for (const name of Object.keys(schema.nodes)) {
    const type = schema.nodes[name]
    const groups = String(type.spec.group ?? '').split(' ')
    if (groups.includes('list')) types.add(type)
  }
  listTypeCache.set(schema, types)
  return types
}

/**
 * Merge two sibling lists only when their attributes match too: a list with
 * its own `start` (or `type`) was numbered deliberately and stays separate.
 */
function isJoinablePair(
  before: ProseMirrorNode,
  after: ProseMirrorNode,
  listTypes: Set<NodeType>,
): boolean {
  // sameMarkup deep-compares attributes, so a list node with an object or
  // array attribute still merges with its twin.
  return listTypes.has(before.type) && before.sameMarkup(after)
}

/** Absolute positions of every boundary between two joinable sibling lists. */
function collectJoinPositions(
  node: ProseMirrorNode,
  contentStart: number,
  listTypes: Set<NodeType>,
  out: number[],
): void {
  let previous: ProseMirrorNode | null = null
  node.forEach((child, offset) => {
    const start = contentStart + offset
    if (previous && isJoinablePair(previous, child, listTypes)) out.push(start)
    // A list can never live in inline content, so don't walk paragraph text.
    if (child.content.size > 0 && !child.type.inlineContent) {
      collectJoinPositions(child, start + 1, listTypes, out)
    }
    previous = child
  })
}

/**
 * Boundaries in `doc` where two adjacent same-kind lists can be joined,
 * ordered back-to-front so applying them leaves the earlier ones valid.
 */
function joinablePositions(doc: ProseMirrorNode, schema: Schema): number[] {
  const listTypes = listTypesIn(schema)
  if (listTypes.size === 0) return []

  const positions: number[] = []
  collectJoinPositions(doc, 0, listTypes, positions)
  return positions.sort((a, b) => b - a).filter((pos) => canJoin(doc, pos))
}

/**
 * Whether the transaction pastes, undoes or redoes. These keep the structure
 * they bring in. A transaction appended by a plugin (TrailingNode does this)
 * has no meta of its own, so ask the root transaction that caused it too.
 */
function isPasteOrHistory(transaction: Transaction): boolean {
  const root = transaction.getMeta('appendedTransaction') as
    | Transaction
    | undefined
  return [transaction, root].some(
    (tr) => tr && (tr.getMeta('paste') || isHistoryTransaction(tr)),
  )
}

/** The ranges that `mapping` changed, as positions in the final document. */
function changedRanges(mapping: Mapping): { from: number; to: number }[] {
  const ranges: { from: number; to: number }[] = []
  mapping.maps.forEach((map, index) => {
    const later = mapping.slice(index + 1)
    // Map both ends inward, so a range never grows over content that a later
    // step inserted beside it.
    map.forEach((_oldFrom, _oldTo, from, to) => {
      ranges.push({ from: later.map(from, 1), to: later.map(to, -1) })
    })
  })
  return ranges
}

/**
 * The boundaries in `newDoc` where these transactions brought lists together.
 * - `at-edit`: the edit touched the boundary.
 * - `new-pair`: the edit is elsewhere, but it turned one list into the kind of
 *   the other. Deleting from a numbered list into a bullet list does that.
 */
function editedPositions(
  transactions: readonly Transaction[],
  oldDoc: ProseMirrorNode,
  newDoc: ProseMirrorNode,
  where: 'at-edit' | 'new-pair',
): number[] {
  const { schema } = newDoc.type
  const positions = joinablePositions(newDoc, schema)
  if (positions.length === 0) return positions

  const mapping = new Mapping()
  for (const transaction of transactions) {
    mapping.appendMapping(transaction.mapping)
  }
  const ranges = changedRanges(mapping)
  const toOldDoc = mapping.invert()

  return positions.filter((pos) => {
    const { nodeBefore, nodeAfter } = newDoc.resolve(pos)
    const start = pos - (nodeBefore?.nodeSize ?? 0)
    const end = pos + (nodeAfter?.nodeSize ?? 0)
    // Content that arrives with two adjacent lists in it keeps them.
    if (ranges.some(({ from, to }) => from <= start && to >= end)) return false

    const touched = ranges.some(
      ({ from, to }) => from <= pos + 1 && to >= pos - 1,
    )
    if (where === 'at-edit') return touched
    if (touched) return false

    const old = oldDoc.resolve(toOldDoc.map(pos))
    return !(
      old.nodeBefore &&
      old.nodeAfter &&
      isJoinablePair(old.nodeBefore, old.nodeAfter, listTypesIn(schema))
    )
  })
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    listJoin: {
      /**
       * Merge every pair of adjacent same-kind lists in the document. The
       * editor never runs this itself: call it to repair a document that was
       * saved with a list split in two. It also works before the editor mounts.
       *
       * It sets no transaction metadata, so it composes in a chain without
       * changing how the caller's own edit is recorded. To repair a document on
       * open without recording a user edit, add the metadata yourself:
       * `chain().joinAdjacentLists().setMeta('preventUpdate', true)
       *   .setMeta('addToHistory', false).run()`
       */
      joinAdjacentLists: () => ReturnType
    }
  }
}

function joinPlugin(name: string, where: 'at-edit' | 'new-pair'): Plugin {
  return new Plugin({
    key: new PluginKey(name),
    appendTransaction: (transactions, oldState, newState) => {
      if (!transactions.some((transaction) => transaction.docChanged)) {
        return null
      }
      // A remote peer's edit arrives as a local transaction. That peer runs
      // this same plugin, and its join replicates on its own — joining here
      // as well means two peers moving the same nodes concurrently, which
      // is a duplicate-content shape rather than a converging one.
      if (isRemoteChange(transactions, newState)) return null
      if (transactions.some(isPasteOrHistory)) return null

      const positions = editedPositions(
        transactions,
        oldState.doc,
        newState.doc,
        where,
      )
      if (positions.length === 0) return null

      const tr = newState.tr
      for (const pos of positions) tr.join(pos)
      return tr
    },
  })
}

/**
 * Merges two lists of the same kind when a hand edit brings them together.
 *
 * ProseMirror does not join sibling lists on its own. Without this, lifting an
 * item out of a list and deleting the paragraph it left behind leaves two
 * `orderedList` nodes side by side, and the second one restarts at 1.
 *
 * Adjacent lists that arrive together stay separate: loaded and pasted content
 * keeps its structure, and undo restores the exact document.
 */
export const ListJoin = Extension.create({
  name: 'listJoin',

  addCommands() {
    return {
      joinAdjacentLists:
        () =>
        ({ tr, dispatch }) => {
          // Answer without touching `tr` when this is only a probe: a
          // `can().chain()` shares one transaction, so joining here would test
          // every later command against an already-joined document.
          const positions = joinablePositions(tr.doc, tr.doc.type.schema)
          if (positions.length === 0) return false
          if (!dispatch) return true

          for (const pos of positions) tr.join(pos)
          return true
        },
    }
  },

  addProseMirrorPlugins() {
    // Two plugins, so the joins arrive as two transactions. An app may refuse
    // changes away from the user's edit (`filterTransaction`), and that must not
    // take the join at the edit with it.
    return [
      joinPlugin('listJoin', 'at-edit'),
      joinPlugin('listJoinNewPair', 'new-pair'),
    ]
  },
})

export default ListJoin
