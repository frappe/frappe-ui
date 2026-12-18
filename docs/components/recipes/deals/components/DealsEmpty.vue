<script setup>
import { computed } from 'vue'
import { Button } from 'frappe-ui'
import { clearFilters, list } from '../lib/deals'

// What the board and the list say when they have nothing to show. Two reasons,
// two next steps.
const props = defineProps({ kind: { type: String, required: true } })
defineEmits(['new'])

const copy = computed(
  () =>
    ({
      'No results': {
        icon: 'lucide-list-filter',
        title: list.search.trim()
          ? `No deals match "${list.search.trim()}"`
          : 'No deals match these filters',
      },
      'First use': {
        icon: 'lucide-handshake',
        title: 'No deals yet',
        hint: 'Deals you are working on show up here, one column for each stage.',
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
    <div class="space-y-1 px-3">
      <p class="text-base-medium text-ink-gray-8">{{ copy.title }}</p>
      <p v-if="copy.hint" class="text-p-sm text-ink-gray-5">{{ copy.hint }}</p>
    </div>
    <Button
      v-if="kind === 'No results'"
      class="mt-2"
      :label="list.search.trim() ? 'Clear search and filters' : 'Clear filters'"
      @click="clearFilters"
    />
    <Button
      v-else
      variant="solid"
      theme="gray"
      class="mt-2"
      icon-left="lucide-plus"
      label="New deal"
      @click="$emit('new')"
    />
  </div>
</template>
