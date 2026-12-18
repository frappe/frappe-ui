<script setup lang="ts">
import { computed, ref } from 'vue'
import { Button, Kanban, TabButtons } from 'frappe-ui'
import type { KanbanColumn, KanbanItem } from 'frappe-ui'

const columns: KanbanColumn[] = [
  { value: 'Open', label: 'Open', color: 'blue' },
  { value: 'Waiting', label: 'Waiting on customer', color: 'amber' },
  { value: 'Resolved', label: 'Resolved', color: 'green' },
]

const tickets: KanbanItem[] = [
  {
    name: 'T-881',
    title: 'Invoice PDF cuts off the last line item',
    subtitle: 'Northwind Traders',
    status: 'Open',
  },
  {
    name: 'T-879',
    title: 'Cannot reset password from the mobile app',
    subtitle: 'Orbit Labs',
    status: 'Waiting',
  },
  {
    name: 'T-870',
    title: 'Export to CSV is missing tax columns',
    subtitle: 'Granite Works',
    status: 'Resolved',
  },
]

const many: KanbanItem[] = Array.from({ length: 240 }, (_, i) => ({
  name: `T-${1000 + i}`,
  title: `Imported ticket ${i + 1}`,
  subtitle: 'Email',
  status: 'Open',
}))

const state = ref('loading')
const states = [
  { value: 'loading', label: 'Loading' },
  { value: 'empty', label: 'First use' },
  { value: 'disabled', label: 'Read only' },
  { value: 'many', label: '240 open' },
]

const items = computed(() => {
  if (state.value === 'empty' || state.value === 'loading') return []
  if (state.value === 'many') return [...many, ...tickets]
  return tickets
})
</script>

<template>
  <div class="flex h-[440px] w-full flex-col gap-3">
    <TabButtons v-model="state" :options="states" class="self-start" />
    <Kanban
      :items="items"
      :columns="columns"
      group-by="status"
      item-key="name"
      :loading="state === 'loading'"
      :disabled="state === 'disabled'"
      class="min-h-0 flex-1"
    >
      <template #empty="{ column }">
        <div v-if="column.value === 'Open'" class="px-1 py-2">
          <p class="text-base-medium text-ink-gray-8">No tickets yet</p>
          <p class="mt-1 text-sm text-ink-gray-5">
            New tickets from email and the portal land here.
          </p>
          <Button class="mt-3" variant="solid" label="New ticket" />
        </div>
        <p v-else class="px-1 py-2 text-base text-ink-gray-4">No tickets</p>
      </template>
    </Kanban>
  </div>
</template>
