<template>
  <div
    v-if="preview"
    class="kanban-lift rounded-6 bg-surface-elevation-1 p-3 transition-[transform,box-shadow] duration-[180ms] ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none dark:bg-surface-elevation-2"
    :class="
      ctx.lifted.settling ? REST_SHADOW : '-rotate-2 scale-[1.02] shadow-lg'
    "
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
    class="shrink-0 rounded-6 bg-surface-elevation-1 p-3 text-start [-webkit-touch-callout:none] outline-none transition-[box-shadow,transform] motion-reduce:transition-none hover:shadow data-[pressed]:scale-[0.98] focus-visible:focus-ring dark:bg-surface-elevation-2"
    :class="[
      held ? 'shadow-lg' : REST_SHADOW,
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

// A card at rest: a soft drop and a faint ring at 14%, no outline. The
// library's `shadow-sm` rings at 20% with a highlight that reads as a line
// under the card in light mode, so dark mode alone uses it.
const REST_SHADOW =
  'shadow-[0_1px_3px_rgba(0,0,0,0.14),0_0_1px_rgba(0,0,0,0.14)] dark:shadow-sm'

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
