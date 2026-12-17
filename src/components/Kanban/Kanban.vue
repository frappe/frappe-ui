<template>
  <div
    ref="root"
    data-slot="kanban"
    :data-dragging="drag.state.item ? '' : undefined"
    :data-disabled="disabled ? '' : undefined"
    :aria-busy="loading || undefined"
    class="flex h-full min-h-0 select-none gap-3 overflow-x-auto overflow-y-hidden max-sm:snap-x max-sm:snap-mandatory data-[dragging]:snap-none"
  >
    <KanbanColumn
      v-for="column in columns"
      :key="column.value"
      :column="column"
      :items="drag.displayed.value.get(column.value) ?? []"
      :item-key="itemKey"
    >
      <!-- Only filled slots are passed on, so a column keeps its own header,
           card and empty text where the caller left them out. -->
      <template v-if="$slots.card" #card="p"
        ><slot name="card" v-bind="p"
      /></template>
      <template v-if="$slots['column-header']" #column-header="p">
        <slot name="column-header" v-bind="p" />
      </template>
      <template v-if="$slots['column-footer']" #column-footer="p">
        <slot name="column-footer" v-bind="p" />
      </template>
      <template v-if="$slots.empty" #empty="p"
        ><slot name="empty" v-bind="p"
      /></template>
    </KanbanColumn>

    <p v-if="!disabled" :id="instructionsId" class="sr-only">
      Press Space to pick up the card. Use the arrow keys to move it, Space to
      drop it, Escape to cancel.
    </p>
    <div class="sr-only" role="status" aria-live="polite">
      {{ liveMessage }}
    </div>

    <!-- Inside the root, so attributes such as `class` reach the board.
         The card lifted by a pointer. It ignores the pointer, so the board
         beneath it can tell where it is over. It is placed by physical
         coordinates from the pointer, in either reading direction. -->
    <Teleport :to="portalTarget ?? 'body'">
      <div
        v-if="drag.state.mode === 'pointer' && drag.state.item"
        ref="ghost"
        data-slot="kanban-drag-preview"
        class="pointer-events-none fixed z-[1000] will-change-transform"
        :class="
          pointer.size.settling && 'transition-transform duration-150 ease-out'
        "
        :style="{ top: 0, left: 0, width: `${pointer.size.width}px` }"
      >
        <div
          class="rounded-6 border bg-surface-elevation-1 p-3 shadow-xl transition-transform duration-150 ease-out motion-reduce:transition-none"
          :class="!pointer.size.settling && 'rotate-2 scale-[1.02]'"
        >
          <slot
            name="card"
            :item="drag.state.item"
            :column="fromColumn!"
            :index="drag.state.fromIndex"
          >
            <KanbanCardBody :item="drag.state.item" :item-key="itemKey" />
          </slot>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { computed, provide, ref } from 'vue'
import KanbanColumn from './KanbanColumn.vue'
import KanbanCardBody from './KanbanCardBody.vue'
import { KanbanContextKey } from './context'
import { moveItem } from './moveItem'
import { useKanbanDrag } from './useKanbanDrag'
import { useKanbanKeyboard } from './useKanbanKeyboard'
import { useKanbanPointer } from './useKanbanPointer'
import { usePortalTarget } from '../../composables/usePortalTarget'
import { useId } from '../../utils/useId'
import type { KanbanEmits, KanbanItem, KanbanProps, KanbanSlots } from './types'

const props = withDefaults(defineProps<KanbanProps>(), {
  itemKey: 'name',
  loading: false,
  disabled: false,
})

const emit = defineEmits<KanbanEmits>()
defineSlots<KanbanSlots>()

/**
 * The records on the board, in order. Bind with `v-model:items` to have a
 * drop write the new array back. With `:items` alone the board shows the move
 * until `items` changes, and your `move` handler decides what to keep.
 */
const items = defineModel<KanbanItem[]>('items', { required: true })

const root = ref<HTMLElement | null>(null)
const ghost = ref<HTMLElement | null>(null)
const liveMessage = ref('')
const instructionsId = useId()
const portalTarget = usePortalTarget()

const drag = useKanbanDrag({
  items,
  columns: () => props.columns,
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
  ghost,
  drag,
  columns: () => props.columns,
  disabled: () => props.disabled || props.loading,
})

const { onCardKeydown } = useKanbanKeyboard({
  root,
  drag,
  columns: () => props.columns,
  disabled: () => props.disabled || props.loading,
  activate: (item) => emit('activate', item),
})

const fromColumn = computed(() =>
  props.columns.find((c) => c.value === drag.state.from),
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

provide(KanbanContextKey, {
  drag,
  lifted: pointer.size,
  loading: () => props.loading,
  disabled: () => props.disabled,
  instructionsId,
  onPointerDown: pointer.onPointerDown,
  onCardKeydown,
  onCardClick,
})
</script>
