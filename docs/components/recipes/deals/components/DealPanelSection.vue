<script setup>
import { ref } from 'vue'
import { Badge, Button } from 'frappe-ui'
import { fold, turn } from '../lib/deals'

// One flat section of the side panel: a divider above it, a header button with
// a count where there is one and a chevron that turns, an optional action at
// the end, and a body that folds.
defineProps({
  title: { type: String, required: true },
  count: { type: Number, default: null },
})
const open = ref(true)
</script>

<template>
  <section class="border-t border-outline-gray-1 px-5 py-3">
    <div class="flex items-center justify-between gap-2">
      <Button
        variant="ghost"
        size="sm"
        :label="title"
        :aria-expanded="open"
        class="-ml-2 text-ink-gray-8"
        @click="open = !open"
      >
        <template #suffix>
          <Badge
            v-if="count !== null"
            variant="subtle"
            :label="String(count)"
          />
          <span
            class="lucide-chevron-down size-4"
            :class="!open && '-rotate-90'"
            :style="turn"
            aria-hidden="true"
          />
        </template>
      </Button>
      <slot name="actions" />
    </div>
    <div class="grid" :style="open ? fold.open : fold.closed" :inert="!open">
      <div class="-mx-5 min-h-0 overflow-hidden px-5">
        <div class="pb-2 pt-1.5">
          <slot />
        </div>
      </div>
    </div>
  </section>
</template>
