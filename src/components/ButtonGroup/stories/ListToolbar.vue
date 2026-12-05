<script setup>
import { computed, ref } from 'vue'
import { Button, ButtonGroup, Dropdown } from 'frappe-ui'

const status = ref('Open')
const fields = ['Created', 'Last updated', 'Priority']
const sortBy = ref('Last updated')
const ascending = ref(false)
const sortOptions = computed(() =>
  fields.map((field) => ({
    label: field,
    icon: field === sortBy.value ? 'lucide-check' : undefined,
    onClick: () => (sortBy.value = field),
  })),
)
</script>

<template>
  <div
    class="flex w-full max-w-[640px] flex-wrap items-center gap-2 rounded-6 border border-outline-gray-1 bg-surface-base px-4 py-3"
  >
    <ButtonGroup v-if="status">
      <Button icon-left="lucide-list-filter" :label="`Status: ${status}`" />
      <Button
        icon="lucide-x"
        aria-label="Clear status filter"
        @click="status = ''"
      />
    </ButtonGroup>
    <Button
      v-else
      icon-left="lucide-list-filter"
      label="Filter"
      @click="status = 'Open'"
    />
    <span class="text-sm text-ink-gray-5">{{ status ? 24 : 312 }} tickets</span>
    <ButtonGroup class="ms-auto" aria-label="Sort">
      <Dropdown :options="sortOptions" align="end">
        <Button icon-left="lucide-arrow-up-down" :label="sortBy" />
      </Dropdown>
      <Button
        :icon="
          ascending
            ? 'lucide-arrow-up-narrow-wide'
            : 'lucide-arrow-down-wide-narrow'
        "
        :aria-label="ascending ? 'Sorted ascending' : 'Sorted descending'"
        :tooltip="ascending ? 'Ascending' : 'Descending'"
        @click="ascending = !ascending"
      />
    </ButtonGroup>
  </div>
</template>
