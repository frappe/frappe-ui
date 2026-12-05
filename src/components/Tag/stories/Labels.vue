<script setup>
import { Tag } from 'frappe-ui'

const dots = {
  Bug: 'bg-surface-red-7',
  Billing: 'bg-surface-blue-7',
  Design: 'bg-surface-violet-7',
  Docs: 'bg-surface-green-7',
  'Needs review': 'bg-surface-amber-7',
}

const issues = [
  {
    id: 482,
    title: 'Invoice PDF cuts off the last line item',
    labels: ['Bug', 'Billing'],
  },
  {
    id: 479,
    title: 'New empty state for the reports page',
    labels: ['Design', 'Needs review'],
  },
  {
    id: 471,
    title: 'Explain proration in the billing guide',
    labels: ['Docs'],
  },
]
</script>

<template>
  <div
    class="w-full max-w-[560px] divide-y divide-outline-gray-1 overflow-hidden rounded-6 border border-outline-gray-1 bg-surface-base"
  >
    <div
      v-for="issue in issues"
      :key="issue.id"
      class="flex items-center gap-2 px-3 py-2.5"
    >
      <span
        class="lucide-circle-dot size-4 shrink-0 text-ink-green-6"
        aria-hidden="true"
      />
      <span class="truncate text-sm text-ink-gray-8">{{ issue.title }}</span>
      <span class="shrink-0 text-sm text-ink-gray-5">#{{ issue.id }}</span>
      <div class="ms-auto flex shrink-0 gap-1">
        <Tag
          v-for="label in issue.labels"
          :key="label"
          variant="outline"
          size="sm"
          :label="label"
        >
          <template #prefix>
            <span
              class="size-1.5 rounded-full"
              :class="dots[label]"
              aria-hidden="true"
            />
          </template>
        </Tag>
      </div>
    </div>
  </div>
</template>
