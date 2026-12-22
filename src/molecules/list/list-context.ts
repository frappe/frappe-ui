import { inject, provide, type ComputedRef, type InjectionKey, type Ref } from 'vue'
import type { ListDivider } from './types'

// Everything a List provides to its descendants. Internal — the public
// contract is the components' props/models and the CSS hooks
// (`--list-gap`, `--list-row-padding-x`, data-slot/
// data-state attributes).
export interface ListContext {
  divider: ComputedRef<ListDivider>
  selectable: ComputedRef<boolean>
  // `selectable="long-press"` on a touch screen: a held row starts selecting.
  longPress: ComputedRef<boolean>
  // Whether a row tap toggles its selection instead of opening it. Always,
  // except in long-press mode on a touch screen while nothing is selected.
  tapToggles: ComputedRef<boolean>
  rowHeight: ComputedRef<number | undefined>

  // Header presence drives ARIA roles: list/listitem without a header,
  // table/row/columnheader/cell with one.
  hasHeader: Ref<boolean>

  isSelected: (value: string) => boolean
  toggleSelection: (value: string) => void
  // Read by <ListSelectionBar>: how many values are selected, and a way to
  // let go of all of them.
  selectedCount: ComputedRef<number>
  clearSelection: () => void

  // Header select-all. <ListRows> feeds the full selectable universe via
  // `setAllValues` — it holds the complete `items` array even when the rows are
  // virtualized, so the header checkbox can reflect/toggle "all" without every
  // row being mounted. `selectAllState` drives the header checkbox's
  // checked/indeterminate/empty rendering.
  setAllValues: (values: string[]) => void
  selectAllState: ComputedRef<'none' | 'some' | 'all'>
  toggleSelectAll: () => void
  // How many row values the header select-all covers.
  selectAllCount: ComputedRef<number>

  // Single "active" row (v-model:active) — the one currently open/highlighted,
  // separate from the checkbox `selection` set. `activatable` is true only when
  // the List actually binds v-model:active, so plain navigation lists opt out.
  activatable: ComputedRef<boolean>
  isActive: (value: string) => boolean
  activate: (value: string) => void
}

const listContextKey: InjectionKey<ListContext> = Symbol('frappe-ui:list')

export function provideListContext(context: ListContext) {
  provide(listContextKey, context)
}

export function useListContext() {
  return inject(listContextKey, null)
}

// What a collapsible <ListGroup> gives the rows inside it: each <ListRows>, and
// each <ListRow> outside one, adds its row count so the header can show it.
export interface ListGroupContext {
  addRows: (count: () => number) => void
}

const listGroupContextKey: InjectionKey<ListGroupContext> = Symbol(
  'frappe-ui:list-group',
)

export function provideListGroupContext(context: ListGroupContext) {
  provide(listGroupContextKey, context)
}

export function useListGroupContext() {
  return inject(listGroupContextKey, null)
}

// Set by <ListRows> so the rows it renders don't count themselves a second
// time in their group.
const listRowsKey: InjectionKey<true> = Symbol('frappe-ui:list-rows')

export function provideInsideListRows() {
  provide(listRowsKey, true)
}

export function useInsideListRows() {
  return inject(listRowsKey, false)
}
