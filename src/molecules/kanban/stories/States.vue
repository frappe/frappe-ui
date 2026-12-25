<script setup lang="ts">
import { computed, ref } from 'vue'
import { Button, Icon, TabButtons, Tooltip } from 'frappe-ui'
import { Kanban, KanbanCard, KanbanCards, KanbanColumn } from 'frappe-ui/kanban'
import type { KanbanColumnProps, KanbanItem } from 'frappe-ui/kanban'

const columns: KanbanColumnProps[] = [
  { value: 'Open', label: 'Open', color: 'blue' },
  { value: 'Resolved', label: 'Resolved', color: 'green' },
]

const tickets: KanbanItem[] = [
  {
    name: 'T-881',
    title: 'Invoice PDF cuts off the last line item',
    customer: 'Northwind Traders',
    opened: 'Dec 14',
    status: 'Open',
  },
  {
    name: 'T-879',
    title: 'Cannot reset password from the mobile app',
    customer: 'Orbit Labs',
    opened: 'Dec 13',
    status: 'Open',
  },
  {
    name: 'T-884',
    title: 'Add a second admin to our account',
    customer: 'Fernwood Dental',
    opened: 'Dec 12',
    status: 'Open',
  },
  {
    name: 'T-886',
    title: 'Webhook retries stop after 3 attempts',
    customer: 'Blue Harbor Logistics',
    opened: 'Dec 11',
    status: 'Open',
  },
  {
    name: 'T-870',
    title: 'Export to CSV is missing tax columns',
    customer: 'Granite Works',
    opened: 'Dec 9',
    status: 'Resolved',
  },
  {
    name: 'T-852',
    title: "Cannot download last month's statement",
    customer: 'Lumen Clinics',
    opened: 'Dec 6',
    status: 'Resolved',
  },
  {
    name: 'T-849',
    title: 'Change the invoice currency to EUR',
    customer: 'Kettle & Pine Coffee Roasters',
    opened: 'Dec 2',
    status: 'Resolved',
  },
]

const many: KanbanItem[] = Array.from({ length: 240 }, (_, i) => ({
  name: `T-${1000 + i}`,
  title: `Imported ticket ${i + 1}`,
  customer: 'Imported from email',
  opened: 'Dec 1',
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
        <template #header-actions>
          <Tooltip text="Add ticket">
            <Button
              variant="ghost"
              size="xs"
              icon="lucide-plus"
              label="Add ticket"
              :disabled="state === 'disabled'"
            />
          </Tooltip>
        </template>
        <KanbanCards v-slot="{ item }">
          <KanbanCard :item="item">
            <!-- Cancels the card's padding, so the head's rule spans it. -->
            <div class="-m-3 pb-3">
              <div
                class="flex h-11 items-center border-b px-3.5 dark:border-outline-gray-2"
              >
                <span
                  class="min-w-0 flex-1 truncate text-base-medium text-ink-gray-7"
                >
                  {{ item.title }}
                </span>
              </div>
              <div
                class="mt-2.5 flex flex-col gap-3.5 px-4 text-base text-ink-gray-6"
              >
                <div class="flex h-4 items-center gap-2">
                  <Icon
                    icon="lucide-building-2"
                    class="size-4 shrink-0 text-ink-gray-5"
                  />
                  <span class="min-w-0 truncate">{{ item.customer }}</span>
                </div>
                <div class="flex h-4 items-center gap-2">
                  <Icon
                    icon="lucide-calendar"
                    class="size-4 shrink-0 text-ink-gray-5"
                  />
                  <span class="min-w-0 truncate">Opened {{ item.opened }}</span>
                </div>
              </div>
            </div>
          </KanbanCard>
        </KanbanCards>
      </KanbanColumn>
    </Kanban>
  </div>
</template>
