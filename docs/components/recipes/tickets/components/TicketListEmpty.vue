<script setup>
import { computed } from 'vue'
import { Button } from 'frappe-ui'
import { clearFilters, list } from '../lib/tickets'

// What the list says when it has nothing to show. Three reasons, three next
// steps.
const props = defineProps({ kind: { type: String, required: true } })
defineEmits(['new'])

const copy = computed(
  () =>
    ({
      'No results': {
        icon: 'lucide-list-filter',
        title: list.search.trim()
          ? `No tickets match "${list.search.trim()}"`
          : 'No tickets match these filters',
      },
      'Empty view': {
        icon: 'lucide-circle-check',
        title: `Nothing in ${list.view}`,
        hint: 'Every ticket here has been dealt with.',
      },
      'First use': {
        icon: 'lucide-inbox',
        title: 'No tickets yet',
        hint: 'Messages from customers show up here as tickets.',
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
      :label="list.search.trim() ? 'Clear search and filters' : 'Clear filters'"
      @click="clearFilters"
    />
    <Button
      v-else-if="kind === 'First use'"
      variant="solid"
      theme="gray"
      class="mt-2"
      icon-left="lucide-plus"
      label="New ticket"
      @click="$emit('new')"
    />
  </div>
</template>
