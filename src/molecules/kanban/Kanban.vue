<template>
  <div
    ref="root"
    data-slot="kanban"
    :data-dragging="drag.state.item ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
    :aria-busy="loading || undefined"
    class="flex h-full min-h-0 select-none gap-3 overflow-x-auto overflow-y-hidden max-sm:snap-x max-sm:snap-mandatory data-[dragging]:snap-none"
  >
    <slot />

    <p v-if="!disabled" :id="instructionsId" class="sr-only">
      Press Space to pick up the card. Use the arrow keys to move it, Space to
      drop it, Escape to cancel.
    </p>
    <div class="sr-only" role="status" aria-live="polite">
      {{ liveMessage }}
    </div>

    <!-- Inside the root, so attributes such as `class` reach the board. -->
    <KanbanDragPreview ref="preview" :column="fromColumn" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, shallowReactive, useTemplateRef } from 'vue'
import KanbanDragPreview from './KanbanDragPreview.vue'
import { provideKanbanContext, type KanbanColumnEntry } from './kanban-context'
import { moveItem } from './moveItem'
import { useKanbanDrag } from './useKanbanDrag'
import { useKanbanKeyboard } from './useKanbanKeyboard'
import { useKanbanPointer } from './useKanbanPointer'
import { useId } from '../../utils/useId'
import type { KanbanEmits, KanbanItem, KanbanProps } from './types'

const props = withDefaults(defineProps<KanbanProps>(), {
  variant: 'ghost',
  itemKey: 'name',
  loading: false,
  disabled: false,
})

const emit = defineEmits<KanbanEmits>()

defineSlots<{
  /** The board's columns: one `KanbanColumn` per stage, in order. */
  default?: () => unknown
}>()

/**
 * The records on the board, in order. Bind with `v-model:items` to have a
 * drop write the new array back. With `:items` alone the board shows the move
 * until `items` changes, and your `move` handler decides what to keep.
 */
const items = defineModel<KanbanItem[]>('items', { required: true })

const root = ref<HTMLElement | null>(null)
const preview = useTemplateRef('preview')
const liveMessage = ref('')
const instructionsId = useId()

// Columns register themselves. The order they mount in is not always the
// order on screen, so keys and hit-testing sort them by DOM position.
const columns = shallowReactive<KanbanColumnEntry[]>([])

function registerColumn(column: KanbanColumnEntry) {
  columns.push(column)
  return () => columns.splice(columns.indexOf(column), 1)
}

function columnsInOrder() {
  return [...columns].sort((a, b) => {
    if (!a.el || !b.el) return 0
    const following = a.el.compareDocumentPosition(b.el)
    return following & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  })
}

const drag = useKanbanDrag({
  items,
  columns: () => columns,
  groupBy: () => props.groupBy,
  itemKey: () => props.itemKey,
  onMove(move) {
    emit('move', move)
    items.value = moveItem(items.value, move, props.groupBy, props.itemKey)
  },
  announce: (message) => (liveMessage.value = message),
})

const pointer = useKanbanPointer({
  root,
  ghost: computed(() => preview.value?.el ?? null),
  drag,
  columns: columnsInOrder,
  disabled: () => props.disabled || props.loading,
})

const { onCardKeydown } = useKanbanKeyboard({
  root,
  drag,
  columns: columnsInOrder,
  disabled: () => props.disabled || props.loading,
  activate: (item) => emit('activate', item),
})

const fromColumn = computed(() =>
  columns.find((c) => c.props.value === drag.state.from),
)

// A click that ends a drag, or lands on a control inside the card, is not an
// activation.
function onCardClick(event: MouseEvent, item: KanbanItem) {
  if (pointer.wasDrag()) return
  const target = event.target as HTMLElement
  const card = event.currentTarget as HTMLElement
  const control = target.closest('button, a, input, textarea, select, label')
  if (control && card.contains(control)) return
  emit('activate', item)
}

provideKanbanContext({
  drag,
  itemKey: () => props.itemKey,
  variant: () => props.variant,
  lifted: pointer.size,
  loading: () => props.loading,
  disabled: () => props.disabled,
  instructionsId,
  registerColumn,
  itemsIn: (value) => drag.displayed.value.get(value) ?? [],
  onPointerDown: pointer.onPointerDown,
  onCardKeydown,
  onCardClick,
})
</script>
