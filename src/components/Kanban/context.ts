import type { InjectionKey } from 'vue'
import type { KanbanDrag } from './useKanbanDrag'
import type { KanbanItem } from './types'

/** What `Kanban` shares with each of its columns. */
export interface KanbanContext {
  drag: KanbanDrag
  /** Size of the card lifted by a pointer, which its slot keeps. */
  lifted: { width: number; height: number }
  loading: () => boolean
  disabled: () => boolean
  /** Id of the hidden text that tells keyboard users how to move a card. */
  instructionsId: string
  onPointerDown: (event: PointerEvent, item: KanbanItem) => void
  onCardKeydown: (event: KeyboardEvent, item: KanbanItem) => void
  onCardClick: (event: MouseEvent, item: KanbanItem) => void
}

export const KanbanContextKey: InjectionKey<KanbanContext> =
  Symbol('KanbanContext')
