<script setup lang="ts">
import { computed, ref } from 'vue'
import { Button, Kanban, KanbanColumn, TabButtons } from 'frappe-ui'
import type { KanbanColumnProps, KanbanItem } from 'frappe-ui'

const columns: KanbanColumnProps[] = [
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
      group-by="status"
      item-key="name"
      :loading="state === 'loading'"
      :disabled="state === 'disabled'"
      class="min-h-0 flex-1"
    >
      <KanbanColumn
        v-for="column in columns"
        :key="column.value"
        v-bind="column"
      >
        <template #footer>
          <Button
            variant="ghost"
            icon-left="lucide-plus"
            label="Add ticket"
            class="w-full justify-start"
            :disabled="state === 'disabled'"
          />
        </template>
      </KanbanColumn>
    </Kanban>
  </div>
</template>
