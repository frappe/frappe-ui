import type { Component } from 'vue'
import type { PopoverAlign, PopoverSide } from '#components/Popover/types.ts'
import type { Editor } from './useEditor'
import {
  commandMeta,
  headingMeta,
  type EditorCommandContext,
  type EditorCommandMeta,
} from './commands'
import { documentDir } from '../../utils/document'
import { CellSelection } from '@tiptap/pm/tables'
import type { EditorState } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'
import { openFontColorPicker } from './components/font-color/fontColorController'
import { openTableCellColorPicker } from './components/table-color/tableCellColorController'
import { openTableSizePicker } from './components/table-size-picker/tableSizePickerController'

/** True when a multi-cell table range is selected (drag across cells). */
function isCellRangeSelection(editor: Editor): boolean {
  return editor.state?.selection instanceof CellSelection
}

export type MenuActionContext = EditorCommandContext

export type CommandMenuItem = {
  // Button glyph: a `lucide-*` string renders as a masked icon span (frappe-ui
  // house convention); a component renders as-is. Predefined items default it.
  icon?: Component | string
  label: string
  /**
   * State-dependent display label (e.g. "Merge cells" vs "Split cell").
   * Renderers fall back to `label`, which stays the stable identity.
   */
  getLabel?: (editor: Editor) => string
  action: (
    editor: Editor,
    context?: MenuActionContext,
  ) => boolean | void | Promise<boolean | void>
  isActive?: (editor: Editor) => boolean
  isDisabled?: (editor: Editor) => boolean
  // Escape hatch for custom toolbar controls. Predefined items prefer actions.
  component?: Component
  /**
   * Whether the item's capability is loaded in the editor. When this returns
   * `false` the renderer hides the item entirely (its extension isn't present),
   * which is what lets one preset adapt across kits with no re-curation. Absent
   * means always available.
   */
  isAvailable?: (editor: Editor) => boolean
}

export type MenuGroupItem = {
  type: 'group'
  icon?: Component | string
  label: string
  items: CommandMenuItem[]
}

export type MenuItem = CommandMenuItem | MenuGroupItem | { type: 'separator' }

/** What `shouldShow` is given on every position update. */
export type EditorMenuShouldShowContext = {
  editor: Editor
  /** The menu's own element. `EditorBubbleMenu` only. */
  element?: HTMLElement
  view: EditorView
  state: EditorState
  oldState?: EditorState
  /** Start of the current selection. */
  from: number
  /** End of the current selection. */
  to: number
}

/**
 * Positioning options shared by `EditorBubbleMenu` and `EditorFloatingMenu`.
 *
 * A narrow owned type, not TipTap's Floating UI bag. The keys below are the
 * whole supported contract, so a key that is not listed is a compile error.
 *
 * This is a break, not a tidy-up. The prop used to take TipTap's own bag, so
 * `arrow`, `size`, `autoPlacement`, `onShow`, `onHide`, `onUpdate`,
 * `onDestroy` and the middleware object forms of `offset`, `flip`, `shift`,
 * `hide` and `inline` type-checked and reached Floating UI. They are removed
 * from the v1 contract.
 */
export type EditorMenuOptions = {
  /**
   * Side of the selection to render the menu on. Same vocabulary as every
   * other overlay in the library. Unset keeps TipTap's own default, `top` for
   * the bubble menu and `right` for the floating menu.
   */
  side?: PopoverSide
  /** Alignment along the chosen side. Default `center`. */
  align?: PopoverAlign
  strategy?: 'absolute' | 'fixed'
  /** Gap in pixels between the menu and its anchor. `0` disables the gap. */
  offset?: number
  /** Flip to the opposite side when there is no room. Default on. */
  flip?: boolean
  /** Slide along the anchor to stay in view. Default on. */
  shift?: boolean
  /** Hide the menu when its anchor is scrolled out of view. */
  hide?: boolean
  /** Position against a wrapped inline selection rather than its bounding box. */
  inline?: boolean
  /** The scrollable element to follow. Defaults to the window. */
  scrollTarget?: HTMLElement | Window
  /** Decide whether the menu shows for the current selection. */
  shouldShow?: (context: EditorMenuShouldShowContext) => boolean
}

function canRun(editor: Editor, command: CommandMenuItem['action']) {
  const canEditor = editor.can?.()
  if (!canEditor?.chain) return true

  let can = true
  const canChain = canEditor.chain()
  const proxyEditor = {
    ...editor,
    chain: () => canChain,
  } as Editor

  try {
    command(proxyEditor)
    can = canChain.run?.() !== false
  } catch {
    can = true
  }

  return can
}

function command(
  meta: EditorCommandMeta,
  action: CommandMenuItem['action'],
  component?: Component,
  canCheck = true,
): CommandMenuItem {
  return {
    label: meta.label,
    icon: meta.icon,
    action,
    isActive: meta.isActive,
    isDisabled: canCheck ? (editor) => !canRun(editor, action) : undefined,
    isAvailable: meta.isAvailable,
    component,
  }
}

export const Bold = command(commandMeta.bold, (editor) => {
  // A CellSelection must keep its cell range — `.focus()` collapses it to a
  // text cursor, so fan bold out across cells without focusing.
  if (isCellRangeSelection(editor)) {
    return editor.chain().toggleCellBold().run()
  }
  return editor.chain().focus().toggleBold().run()
})
export const Italic = command(commandMeta.italic, (editor) =>
  editor.chain().focus().toggleItalic().run(),
)
export const Strike = command(commandMeta.strike, (editor) =>
  editor.chain().focus().toggleStrike().run(),
)
// Inline `code` mark toggle. Exported as `InlineCode` (not `Code`) so it doesn't
// collide with the `Code` extension export; its visible/aria label is still "Code".
export const InlineCode = command(commandMeta.inlineCode, (editor) =>
  editor.chain().focus().toggleCode().run(),
)
export const BulletList = command(commandMeta.bulletList, (editor) =>
  editor.chain().focus().toggleBulletList().run(),
)
export const OrderedList = command(commandMeta.orderedList, (editor) =>
  editor.chain().focus().toggleOrderedList().run(),
)
export const Blockquote = command(commandMeta.blockquote, (editor) =>
  editor.chain().focus().toggleBlockquote().run(),
)
const setParagraph: CommandMenuItem['action'] = (editor) =>
  editor.chain().focus().setParagraph().run()
export const Paragraph: CommandMenuItem = {
  ...command(commandMeta.paragraph, setParagraph),
  // `setParagraph` cannot run in a paragraph, where the button is pressed.
  isDisabled: (editor) =>
    !editor.isActive('paragraph') && !canRun(editor, setParagraph),
}

function heading(level: 1 | 2 | 3 | 4 | 5 | 6): CommandMenuItem {
  return command(headingMeta(level), (editor) =>
    editor.chain().focus().toggleHeading({ level }).run(),
  )
}

export const H1 = heading(1)
export const H2 = heading(2)
export const H3 = heading(3)
export const H4 = heading(4)
export const H5 = heading(5)
export const H6 = heading(6)
export const HeadingGroup: MenuGroupItem = {
  type: 'group',
  label: 'Heading',
  items: [H2, H3, H4],
}

function align(meta: EditorCommandMeta, alignment: string): CommandMenuItem {
  return command(meta, (editor) => {
    // Keep a multi-cell range intact: `.focus()` would collapse the
    // CellSelection so alignment only hits the anchor cell.
    if (isCellRangeSelection(editor)) {
      return editor.chain().setCellTextAlign(alignment).run()
    }
    return editor.chain().focus().setTextAlign(alignment).run()
  })
}
export const AlignLeft = align(commandMeta.alignLeft, 'left')
export const AlignCenter = align(commandMeta.alignCenter, 'center')
export const AlignRight = align(commandMeta.alignRight, 'right')
// Named color/highlight (`namedColor`/`namedHighlight`) drive an imperative
// picker so the toolbar button remains owned by MenuItems.
export const FontColor = command(
  commandMeta.fontColor,
  (editor, context) => {
    if (!context?.trigger) return
    openFontColorPicker({ editor, anchor: context.trigger })
  },
  undefined,
  false,
)
export const FontHighlight = command(commandMeta.fontHighlight, (editor) =>
  editor.chain().focus().toggleHighlightByName('yellow').run(),
)
export const InsertImage = command(
  commandMeta.image,
  (editor) => editor.chain().focus().selectAndUploadImage().run(),
  undefined,
  false,
)
export const InsertVideo = command(
  commandMeta.video,
  (editor) => editor.chain().focus().selectAndUploadVideo().run(),
  undefined,
  false,
)
// Like InsertVideo, exposed as a command but not added to any default toolbar;
// the primary entry points for attachments are drag/drop and paste.
export const InsertAttachment = command(
  commandMeta.attachment,
  (editor) => editor.chain().focus().selectAndUploadFile().run(),
  undefined,
  false,
)
export const InsertLink = command(
  commandMeta.link,
  (editor) => editor.commands.openLinkEditor(),
  undefined,
  false,
)
export const InsertIframe = command(
  commandMeta.embed,
  (editor) => editor.commands.openIframeDialog(),
  undefined,
  false,
)
// Opens a size-picker grid anchored to the toolbar button; without a trigger
// (programmatic call) it inserts the default 3×3 directly. Like the other
// picker-opening items, the action can't be probed via `can()`.
export const InsertTable = command(
  commandMeta.table,
  (editor, context) => {
    if (context?.trigger) {
      openTableSizePicker({ editor, anchor: context.trigger })
      return
    }
    return editor
      .chain()
      .focus()
      .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
      .run()
  },
  undefined,
  false,
)
export const HorizontalRule = command(commandMeta.horizontalRule, (editor) =>
  editor.chain().focus().setHorizontalRule().run(),
)

// History controls. `isActive` doesn't apply; availability is left open (history
// ships in StarterKit) and the button disables itself when there's nothing to do.
export const Undo: CommandMenuItem = {
  label: 'Undo',
  icon: 'lucide-undo-2',
  action: (editor) => editor.chain().focus().undo().run(),
  isDisabled: (editor) => !editor.can().undo(),
}
export const Redo: CommandMenuItem = {
  label: 'Redo',
  icon: 'lucide-redo-2',
  action: (editor) => editor.chain().focus().redo().run(),
  isDisabled: (editor) => !editor.can().redo(),
}

export const Separator: MenuItem = { type: 'separator' }

// ---------------------------------------------------------------------------
// Table controls
//
// Surfaced in a contextual toolbar (`EditorTableMenu`) that appears only while
// the selection is inside a table. Each item disables itself through the
// editor's `can()` chain (via `canRun`), and the whole set self-prunes when the
// Table extension isn't loaded — `isAvailable` checks the live schema, so the
// same `tableToolbar` is inert in a comment editor and live in a doc editor.
// ---------------------------------------------------------------------------

/** True when the Table extension's node is present in the active schema. */
function tableLoaded(editor: Editor): boolean {
  return !!editor.schema.nodes.table
}

function tableCommand(
  label: string,
  icon: string,
  action: CommandMenuItem['action'],
  isActive?: (editor: Editor) => boolean,
): CommandMenuItem {
  return {
    label,
    icon,
    action,
    isActive,
    isDisabled: (editor) => !canRun(editor, action),
    isAvailable: tableLoaded,
  }
}

export const TableAddColumnBefore = tableCommand(
  'Insert column left',
  'lucide-arrow-left-to-line',
  (editor) => addColumnOnSide(editor, 'left'),
)
export const TableAddColumnAfter = tableCommand(
  'Insert column right',
  'lucide-arrow-right-to-line',
  (editor) => addColumnOnSide(editor, 'right'),
)
// "Left" and "right" name the side on screen. An RTL table runs right to left,
// so there the column after the cell is the one on its left.
function addColumnOnSide(editor: Editor, side: 'left' | 'right') {
  const chain = editor.chain().focus()
  const before = (side === 'left') === (documentDir() === 'ltr')
  return (before ? chain.addColumnBefore() : chain.addColumnAfter()).run()
}

export const TableDeleteColumn = tableCommand(
  'Delete column',
  'lucide-square-x',
  (editor) => editor.chain().focus().deleteColumn().run(),
)
export const TableAddRowBefore = tableCommand(
  'Insert row above',
  'lucide-arrow-up-to-line',
  (editor) => editor.chain().focus().addRowBefore().run(),
)
export const TableAddRowAfter = tableCommand(
  'Insert row below',
  'lucide-arrow-down-to-line',
  (editor) => editor.chain().focus().addRowAfter().run(),
)
export const TableDeleteRow = tableCommand(
  'Delete row',
  'lucide-square-x',
  (editor) => editor.chain().focus().deleteRow().run(),
)
// Active when the cursor sits in a header cell, so the toggle reflects the
// state of the row it would flip.
export const TableToggleHeaderRow = tableCommand(
  'Toggle header row',
  'lucide-panel-top',
  (editor) => editor.chain().focus().toggleHeaderRow().run(),
  (editor) => editor.isActive('tableHeader'),
)
// One button for both directions: merges a multi-cell selection, splits a
// merged cell. `can()` disables it when neither applies; the label names
// whichever direction currently applies.
export const TableMergeOrSplit: CommandMenuItem = {
  ...tableCommand(
    'Merge or split cells',
    'lucide-table-cells-merge',
    (editor) => editor.chain().focus().mergeOrSplit().run(),
  ),
  getLabel: (editor) =>
    editor.can().mergeCells()
      ? 'Merge cells'
      : editor.can().splitCell()
        ? 'Split cell'
        : 'Merge or split cells',
}
export const TableDelete = tableCommand(
  'Delete table',
  'lucide-trash-2',
  (editor) => editor.chain().focus().deleteTable().run(),
)
// Opens an imperative picker (cell background + text color), so it owns no
// can()-probe (which would invoke the action). `isAvailable` self-prunes it when
// the Table extension is absent, matching the other table controls.
export const CellColor: CommandMenuItem = {
  label: 'Cell color',
  icon: 'lucide-paint-bucket',
  action: (editor, context) => {
    if (!context?.trigger) return
    openTableCellColorPicker({ editor, anchor: context.trigger })
  },
  isAvailable: tableLoaded,
}

/** Contextual table toolbar, consumed by `EditorTableMenu`. */
export const tableToolbar: MenuItem[] = [
  TableAddColumnBefore,
  TableAddColumnAfter,
  TableDeleteColumn,
  Separator,
  TableAddRowBefore,
  TableAddRowAfter,
  TableDeleteRow,
  Separator,
  TableToggleHeaderRow,
  TableMergeOrSplit,
  CellColor,
  Separator,
  TableDelete,
]

export const minimalToolbar: MenuItem[] = [Bold, Italic, InsertLink]
export const commentToolbar: MenuItem[] = [
  Bold,
  Italic,
  Strike,
  Separator,
  BulletList,
  OrderedList,
  InsertLink,
]
export const articleToolbar: MenuItem[] = [
  HeadingGroup,
  Separator,
  Bold,
  Italic,
  Strike,
  Separator,
  BulletList,
  OrderedList,
  Blockquote,
  InsertLink,
  InsertImage,
  InsertTable,
]
