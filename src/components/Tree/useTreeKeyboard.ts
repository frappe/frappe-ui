import type { Ref } from 'vue'
import { documentDir } from '../../utils/document'
import type { TreeKey, TreeNode } from './types'

/** One visible (un-collapsed) row, in render order. */
export interface FlatNode {
  key: TreeKey
  node: TreeNode
  parentKey: TreeKey | null
  level: number
  hasChildren: boolean
  expanded: boolean
}

interface KeyboardOptions {
  /** Visible rows in render order; recomputed as expansion changes. */
  flat: Ref<FlatNode[]>
  focusedKey: Ref<TreeKey | null>
  labelOf: (node: TreeNode) => string
  focus: (key: TreeKey) => void
  itemEl: (key: TreeKey) => HTMLElement | undefined
  expand: (node: TreeNode) => void
  collapse: (node: TreeNode) => void
  toggle: (node: TreeNode) => void
  activate: (node: TreeNode) => void
}

/**
 * Roving-focus keyboard navigation for the tree, following the WAI-ARIA
 * Tree View pattern (P12). Operates on the flattened list of visible rows.
 */
export function useTreeKeyboard(options: KeyboardOptions) {
  const { flat, focusedKey, focus, expand, collapse, toggle, activate } =
    options

  let typeahead = ''
  let typeaheadTimer: ReturnType<typeof setTimeout> | null = null

  const indexOfFocused = () =>
    flat.value.findIndex((f) => f.key === focusedKey.value)

  function focusAt(index: number): void {
    const item = flat.value[index]
    if (item) focus(item.key)
  }

  function moveToParent(current: FlatNode): void {
    if (current.parentKey == null) return
    focus(current.parentKey)
  }

  function typeaheadSearch(char: string): void {
    if (typeaheadTimer) clearTimeout(typeaheadTimer)
    typeahead += char.toLowerCase()
    typeaheadTimer = setTimeout(() => (typeahead = ''), 500)

    const start = Math.max(indexOfFocused(), 0)
    const ordered = [
      ...flat.value.slice(start + 1),
      ...flat.value.slice(0, start + 1),
    ]
    const match = ordered.find((f) =>
      options.labelOf(f.node).toLowerCase().startsWith(typeahead),
    )
    if (match) focus(match.key)
  }

  function onKeydown(e: KeyboardEvent): void {
    // Let the browser handle modified keys (Alt/Cmd/Ctrl+Arrow, Ctrl+Home/End, etc.)
    if (e.altKey || e.metaKey || e.ctrlKey) return

    const index = indexOfFocused()
    const current = flat.value[index]
    if (!current && !['Home', 'End'].includes(e.key)) return

    // Rows open toward the reading direction, which is leftward on an RTL page.
    const [openKey, closeKey] =
      documentDir() === 'rtl'
        ? ['ArrowLeft', 'ArrowRight']
        : ['ArrowRight', 'ArrowLeft']

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        focusAt(Math.min(index + 1, flat.value.length - 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        focusAt(Math.max(index - 1, 0))
        break
      case openKey:
        e.preventDefault()
        if (current.hasChildren && !current.expanded) expand(current.node)
        else if (current.hasChildren && current.expanded) focusAt(index + 1)
        break
      case closeKey:
        e.preventDefault()
        if (current.hasChildren && current.expanded) collapse(current.node)
        else moveToParent(current)
        break
      case 'Home':
        e.preventDefault()
        focusAt(0)
        break
      case 'End':
        e.preventDefault()
        focusAt(flat.value.length - 1)
        break
      case 'Enter':
      case ' ':
        // Keydown bubbles here from controls inside a row (a button in
        // #item-suffix, an input in #item-label), while `focusedKey` still
        // names the last focused row. Only a keydown on that row's own
        // treeitem acts; anything else keeps its own Enter/Space.
        if (e.target !== options.itemEl(current.key)) return
        e.preventDefault()
        if (current.hasChildren) toggle(current.node)
        else activate(current.node)
        break
      default:
        if (e.key.length === 1) {
          typeaheadSearch(e.key)
        }
    }
  }

  return { onKeydown }
}
