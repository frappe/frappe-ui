<script setup lang="ts">
import { computed } from 'vue'
import { Button, Popover, Select, TabButtons } from 'frappe-ui'
import {
  columns,
  chooseSort,
  order,
  ORDER_LABELS,
  SORT_OPTIONS,
  sortBy,
  type ColumnKey,
  type SortBy,
  type ViewMode,
} from '../lib/view'

// Suite's view settings: one settings button, and inside it the List / Grid switch, then sort and
// order (only where the listing can be arranged), then the columns (list view only).
const props = defineProps<{
  view: ViewMode
  arrangeable: boolean
  inOwnSpace: boolean
  offered: Record<ColumnKey, boolean>
  dateColumn: 'modified' | 'opened'
}>()
const emit = defineEmits<{ 'update:view': [view: ViewMode] }>()

const viewOptions = [
  { value: 'list', label: 'List', iconLeft: 'lucide-list' },
  { value: 'grid', label: 'Grid', iconLeft: 'lucide-layout-grid' },
]
const sorts = computed(() =>
  SORT_OPTIONS.filter((o) => !(o.value === 'owner' && props.inOwnSpace)).map(
    (o) => ({ label: o.label, value: o.value }),
  ),
)
const orders = computed(() => [
  { label: ORDER_LABELS[sortBy.value][0], value: 'asc' },
  { label: ORDER_LABELS[sortBy.value][1], value: 'desc' },
])
const pills = computed(() =>
  (
    [
      { key: 'access', label: 'Access' },
      { key: 'owner', label: 'Owner' },
      {
        key: 'modified',
        label: props.dateColumn === 'opened' ? 'Opened' : 'Modified',
      },
      { key: 'type', label: 'Type' },
      { key: 'size', label: 'Size' },
    ] as { key: ColumnKey; label: string }[]
  ).filter((p) => props.offered[p.key]),
)
</script>

<template>
  <Popover align="end">
    <template #trigger>
      <Button icon="lucide-settings-2" aria-label="View settings" />
    </template>
    <div role="group" class="w-80 max-w-[calc(100vw-20px)] text-ink-gray-8">
      <div class="p-3">
        <TabButtons
          fluid
          size="sm"
          aria-label="View"
          :model-value="view"
          :options="viewOptions"
          @update:model-value="emit('update:view', $event as ViewMode)"
        />
      </div>
      <div
        v-if="arrangeable"
        class="space-y-2 border-t border-outline-elevation-2 p-3"
      >
        <Select
          label="Sort by"
          :model-value="sortBy"
          :options="sorts"
          @update:model-value="chooseSort($event as SortBy)"
        />
        <Select
          label="Order"
          :model-value="order"
          :options="orders"
          @update:model-value="order = $event"
        />
      </div>
      <div
        v-if="view === 'list' && pills.length"
        class="border-t border-outline-elevation-2 p-3"
      >
        <h3 class="text-sm text-ink-gray-5">Columns</h3>
        <div class="mt-2 flex flex-wrap gap-1.5">
          <Button
            v-for="pill in pills"
            :key="pill.key"
            class="[button&]:rounded-full"
            :variant="columns[pill.key] ? 'subtle' : 'outline'"
            :label="pill.label"
            :aria-pressed="columns[pill.key]"
            @click="columns[pill.key] = !columns[pill.key]"
          />
        </div>
      </div>
    </div>
  </Popover>
</template>
