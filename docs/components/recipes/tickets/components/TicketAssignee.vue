<script setup>
import { Avatar } from 'frappe-ui'
import { imageOf } from '../lib/tickets'

// The assignee as an avatar, or an empty dashed slot of the same size so the
// column keeps its width when nobody has the ticket. `xs` is the size of a
// menu's icon slot, `md` the list's.
const props = defineProps({
  name: { type: String, default: '' },
  size: { type: String, default: 'md' },
})
</script>

<template>
  <Avatar v-if="name" :image="imageOf(name)" :label="name" :size="props.size" />
  <span
    v-else
    class="grid shrink-0 place-items-center rounded-full border border-dashed border-outline-gray-3 text-ink-gray-4"
    :class="props.size === 'xs' ? 'size-4' : 'size-6'"
    role="img"
    aria-label="Unassigned"
  >
    <span
      :class="props.size === 'xs' ? 'lucide-user size-2' : 'lucide-user size-3'"
      aria-hidden="true"
    />
  </span>
</template>
