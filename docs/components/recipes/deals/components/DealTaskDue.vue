<script setup>
import { computed } from 'vue'
import { Tooltip } from 'frappe-ui'
import { dueState } from '../lib/dealItems'

// The due date: the short date, in red once overdue, with the full date in a
// tip. `relative` swaps an overdue date for "Overdue by 2 days". An undated
// task shows nothing. The root is `relative` so the tip works above a row's
// stretched button, and a click on it falls through to the parent's handler.
const props = defineProps({
  task: { type: Object, required: true },
  relative: { type: Boolean, default: false },
})
const due = computed(() => dueState(props.task))
</script>

<template>
  <span v-if="due" class="relative block min-w-0">
    <Tooltip :text="due.full">
      <span
        class="block truncate text-sm tabular-nums"
        :class="due.overdue ? 'text-ink-red-5' : 'text-ink-gray-5'"
      >
        {{ relative && due.overdue ? due.relative : due.short }}
      </span>
    </Tooltip>
  </span>
</template>
