<script setup lang="ts">
import { ref } from 'vue'
import { Kanban, KanbanColumn } from 'frappe-ui'
import type { KanbanColumnProps, KanbanItem, KanbanMoveEvent } from 'frappe-ui'

const columns: KanbanColumnProps[] = [
  { value: 'Applied', label: 'Applied', icon: 'lucide-inbox' },
  { value: 'Screen', label: 'Phone screen', color: 'blue' },
  { value: 'Interview', label: 'Interview', color: 'violet' },
  { value: 'Offer', label: 'Offer', color: 'green' },
]

const candidates = ref<KanbanItem[]>([
  {
    name: 'C-1',
    title: 'Priya Nair',
    subtitle: 'Frontend engineer',
    status: 'Applied',
  },
  {
    name: 'C-2',
    title: 'Tomás Ferreira',
    subtitle: 'Product designer',
    status: 'Applied',
  },
  {
    name: 'C-3',
    title: 'Aiko Tanaka',
    subtitle: 'Frontend engineer',
    status: 'Screen',
  },
  {
    name: 'C-4',
    title: 'Daniel Okafor-Whitfield',
    subtitle: 'Engineering manager, payments platform',
    status: 'Interview',
  },
])

const lastMove = ref('')

// The board emits the move; the page decides what to keep. Here it updates
// its own list, as it would after the server accepts the new status.
function onMove({ item, from, to, index }: KanbanMoveEvent) {
  const rest = candidates.value.filter((c) => c.name !== item.name)
  const inTarget = rest.filter((c) => c.status === to)
  const before = inTarget[index]
  const at = before ? rest.indexOf(before) : rest.length
  rest.splice(at, 0, { ...item, status: to })
  candidates.value = rest
  lastMove.value = `${item.title}: ${from} → ${to}`
}
</script>

<template>
  <div class="flex h-[420px] w-full flex-col gap-3">
    <Kanban
      :items="candidates"
      group-by="status"
      item-key="name"
      class="min-h-0 flex-1"
      @move="onMove"
    >
      <KanbanColumn
        v-for="column in columns"
        :key="column.value"
        v-bind="column"
      />
    </Kanban>
    <p class="text-sm text-ink-gray-5" aria-live="polite">
      {{ lastMove || 'Drag a candidate to another stage.' }}
    </p>
  </div>
</template>
