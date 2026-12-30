<script setup lang="ts">
import { computed } from 'vue'
import { Button } from 'frappe-ui'

// Suite's search empty state: what was searched, and the way out.
const props = defineProps<{ text: string; filtered: boolean; idle?: boolean }>()
defineEmits<{ (event: 'remove-filters'): void }>()

const title = computed(() =>
  props.text && props.filtered
    ? `No mail matches “${props.text}” with these filters`
    : props.text
      ? `No mail matches “${props.text}”`
      : 'No mail matches these filters',
)
</script>

<template>
  <div
    class="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center"
  >
    <div class="rounded-full bg-surface-gray-2 p-3 text-ink-gray-5">
      <span
        class="size-6"
        :class="idle ? 'lucide-search' : 'lucide-search-x'"
        aria-hidden="true"
      />
    </div>
    <template v-if="idle">
      <p class="max-w-xs text-p-base text-ink-gray-6">
        Search finds words in the subject, the people and the body of your mail.
      </p>
    </template>
    <template v-else>
      <p class="text-p-base-medium text-ink-gray-8">{{ title }}</p>
      <Button
        v-if="filtered"
        label="Remove filters"
        @click="$emit('remove-filters')"
      />
    </template>
  </div>
</template>
