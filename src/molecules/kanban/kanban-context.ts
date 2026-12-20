import { inject, provide, type InjectionKey, type VNode } from 'vue'
import type { KanbanDrag } from './useKanbanDrag'
import type {
  KanbanCardsSlotProps,
  KanbanColumnProps,
  KanbanItem,
  KanbanProps,
} from './types'

/** A column as the board knows it, registered by `KanbanColumn`. */
export interface KanbanColumnEntry {
  props: KanbanColumnProps
  el: HTMLElement | null
  /** `KanbanCards`' default slot, which the drag preview renders for the held card. */
  renderCard?: (props: KanbanCardsSlotProps) => VNode[]
}

/** What `Kanban` shares with its columns, card lists and cards. */
export interface KanbanContext {
  drag: KanbanDrag
  itemKey: () => string
  variant: () => NonNullable<KanbanProps['variant']>
  /** Size of the card lifted by a pointer, which its slot keeps. */
  lifted: { width: number; height: number; settling: boolean }
  loading: () => boolean
  disabled: () => boolean
  /** Id of the hidden text that tells keyboard users how to move a card. */
  instructionsId: string
  /** Adds a column and returns the function that removes it. */
  registerColumn: (column: KanbanColumnEntry) => () => void
  /** The items shown in a column, with a held card where it now sits. */
  itemsIn: (value: KanbanColumnProps['value']) => KanbanItem[]
  onPointerDown: (event: PointerEvent, item: KanbanItem) => void
  onCardKeydown: (event: KeyboardEvent, item: KanbanItem) => void
  onCardClick: (event: MouseEvent, item: KanbanItem) => void
}

const kanbanContextKey: InjectionKey<KanbanContext> = Symbol('frappe-ui:kanban')
const kanbanColumnKey: InjectionKey<KanbanColumnEntry> = Symbol(
  'frappe-ui:kanban-column',
)
// Set inside the drag preview, where a card draws its lifted copy.
const kanbanPreviewKey: InjectionKey<boolean> = Symbol(
  'frappe-ui:kanban-preview',
)

export function provideKanbanContext(context: KanbanContext) {
  provide(kanbanContextKey, context)
}

export function useKanbanContext() {
  return required(inject(kanbanContextKey, null), 'Kanban')
}

export function provideKanbanColumn(column: KanbanColumnEntry) {
  provide(kanbanColumnKey, column)
}

export function useKanbanColumn() {
  return required(inject(kanbanColumnKey, null), 'KanbanColumn')
}

export function provideKanbanPreview() {
  provide(kanbanPreviewKey, true)
}

export function useKanbanPreview() {
  return inject(kanbanPreviewKey, false)
}

function required<T>(value: T | null, parent: string): T {
  if (!value)
    throw new Error(`[frappe-ui] This Kanban part must sit inside <${parent}>.`)
  return value
}
