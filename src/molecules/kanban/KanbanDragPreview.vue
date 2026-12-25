<template>
  <!-- The card lifted by a pointer. It ignores the pointer, so the board
       beneath it can tell where it is over. It is placed by physical
       coordinates from the pointer, in either reading direction. -->
  <Teleport :to="portalTarget ?? 'body'">
    <div
      v-if="ctx.drag.state.mode === 'pointer' && ctx.drag.state.item"
      ref="el"
      data-slot="kanban-drag-preview"
      class="pointer-events-none fixed z-[1000] will-change-transform"
      :class="
        ctx.lifted.settling &&
        'transition-transform duration-[220ms] ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none'
      "
      :style="{ top: 0, left: 0, width: `${ctx.lifted.width}px` }"
    >
      <HeldCard />
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { h, useTemplateRef } from 'vue'
import KanbanCard from './KanbanCard.vue'
import {
  provideKanbanPreview,
  useKanbanContext,
  type KanbanColumnEntry,
} from './kanban-context'
import { usePortalTarget } from '../../composables/usePortalTarget'

const props = defineProps<{
  /** The column the held card came from, whose card slot draws the copy. */
  column?: KanbanColumnEntry
}>()

const ctx = useKanbanContext()
const portalTarget = usePortalTarget()
const el = useTemplateRef<HTMLElement>('el')

// A `KanbanCard` rendered here draws its lifted copy instead of a list card.
provideKanbanPreview()

// The same slot the column renders its cards with, so the copy carries the
// card's own content.
function HeldCard() {
  const item = ctx.drag.state.item!
  const index = ctx.drag.state.fromIndex
  return props.column?.renderCard?.({ item, index }) ?? h(KanbanCard, { item })
}

defineExpose({ el })
</script>
