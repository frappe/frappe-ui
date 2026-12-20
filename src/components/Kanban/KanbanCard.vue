<template>
  <div
    v-if="preview"
    class="kanban-lift rounded-6 border bg-surface-elevation-1 p-3 shadow-lg transition-[transform,box-shadow] duration-[180ms] ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none"
    :class="ctx.lifted.settling ? 'shadow-none' : '-rotate-2 scale-[1.02]'"
  >
    <slot><KanbanCardBody :item="item" :item-key="ctx.itemKey()" /></slot>
  </div>
  <div
    v-else
    role="listitem"
    data-slot="kanban-card"
    :data-key="key"
    :data-dragging="held ? '' : undefined"
    :data-state="held ? ctx.drag.state.mode : undefined"
    tabindex="0"
    :aria-describedby="ctx.disabled() ? undefined : ctx.instructionsId"
    class="shrink-0 rounded-6 border bg-surface-elevation-1 p-3 text-start [-webkit-touch-callout:none] outline-none transition-[border-color,box-shadow,transform] motion-reduce:transition-none hover:border-outline-gray-2 data-[pressed]:scale-[0.98] data-[pressed]:border-outline-gray-2 focus-visible:focus-ring"
    :class="[
      held && 'border-outline-gray-3 shadow-lg',
      (held || key === ctx.drag.landedKey.value) && 'kanban-landed',
      ctx.disabled() ? 'cursor-pointer' : 'cursor-grab',
    ]"
    @pointerdown="ctx.onPointerDown($event, item)"
    @keydown="ctx.onCardKeydown($event, item)"
    @click="ctx.onCardClick($event, item)"
    @dragstart.prevent
    @contextmenu="ctx.drag.state.item && $event.preventDefault()"
  >
    <slot><KanbanCardBody :item="item" :item-key="ctx.itemKey()" /></slot>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import KanbanCardBody from './KanbanCardBody.vue'
import { useKanbanContext, useKanbanPreview } from './kanban-context'
import type { KanbanCardProps } from './types'

const props = defineProps<KanbanCardProps>()

defineSlots<{
  /** The card's content. Without it, the item's `title` and `subtitle`. */
  default?: () => unknown
}>()

const ctx = useKanbanContext()
// Inside the drag preview, the card draws the copy under the pointer. The
// template has no comment at its root: a comment there makes the root a
// fragment in development, and the list's enter fade needs one element.
const preview = useKanbanPreview()

const key = computed(() => ctx.drag.keyOf(props.item))
// Held from the keyboard: a card lifted by a pointer is never rendered here,
// as its column shows a plain slot instead.
const held = computed(
  () => ctx.drag.dragKey.value !== null && key.value === ctx.drag.dragKey.value,
)
</script>

<style scoped>
/* The lifted card eases up from flat when it is picked up. */
.kanban-lift {
  animation: kanban-lift 180ms cubic-bezier(0.2, 0, 0, 1);
}
@keyframes kanban-lift {
  from {
    transform: none;
    box-shadow: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .kanban-lift {
    animation: none;
  }
}
</style>
