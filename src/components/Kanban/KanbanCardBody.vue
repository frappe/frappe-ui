<template>
  <div
    class="line-clamp-2 break-words text-base-medium text-ink-gray-9"
    data-slot="kanban-card-title"
  >
    {{ item.title ?? item[itemKey] }}
  </div>
  <div
    v-if="item.subtitle"
    class="mt-1 truncate text-sm text-ink-gray-5"
    data-slot="kanban-card-subtitle"
  >
    {{ item.subtitle }}
  </div>
</template>

<script setup lang="ts">
import type { KanbanItem } from './types'

// The default inside of a card: the title on up to two lines, then an
// optional subtitle on one.
defineProps<{ item: KanbanItem; itemKey: string }>()
</script>
