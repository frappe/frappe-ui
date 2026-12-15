<script setup>
import { computed } from 'vue'
import { Button } from 'frappe-ui'
import { clearFilters, hiddenCompleted, list } from '../lib/tasks'

// What the list says when it has nothing to show. Three different reasons, three
// different next steps.
const props = defineProps({ kind: { type: String, required: true } })
defineEmits(['new'])

const copy = computed(
  () =>
    ({
      'No results': {
        icon: 'lucide-list-filter',
        title: 'No tasks match these filters',
      },
      'All done': {
        icon: 'lucide-circle-check',
        title: 'Everything here is done',
        hint: `${hiddenCompleted.value} completed ${hiddenCompleted.value === 1 ? 'task is' : 'tasks are'} hidden.`,
      },
      'First use': {
        icon: 'lucide-list-checks',
        title: 'No tasks yet',
        hint: 'Tasks you create show up here.',
      },
    })[props.kind],
)
</script>

<template>
  <div
    class="flex flex-col items-center justify-center gap-3 py-16 text-center"
  >
    <div class="rounded-full bg-surface-gray-2 p-3 text-ink-gray-5">
      <span class="size-6" :class="copy.icon" aria-hidden="true" />
    </div>
    <div class="space-y-1">
      <p class="text-base-medium text-ink-gray-8">{{ copy.title }}</p>
      <p v-if="copy.hint" class="text-p-sm text-ink-gray-5">{{ copy.hint }}</p>
    </div>
    <Button
      v-if="kind === 'No results'"
      class="mt-2"
      label="Clear filters"
      @click="clearFilters"
    />
    <Button
      v-else-if="kind === 'All done'"
      class="mt-2"
      label="Show completed tasks"
      @click="list.showCompleted = true"
    />
    <Button
      v-else
      variant="solid"
      theme="gray"
      class="mt-2"
      icon-left="lucide-plus"
      label="New task"
      @click="$emit('new')"
    />
  </div>
</template>
