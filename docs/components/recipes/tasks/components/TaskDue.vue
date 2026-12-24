<script setup>
import { computed } from 'vue'
import { Tooltip } from 'frappe-ui'
import { useOpenTask } from '../lib/openTask'
import { dueCell } from '../lib/tasks'

// The due date: the short date, or the detail page's wording once it is
// overdue, in red. A tip spells out the relative wording for every other date.
// An undated task shows nothing.
const props = defineProps({ task: { type: Object, required: true } })
const due = computed(() => dueCell(props.task))
const open = useOpenTask()
</script>

<template>
  <span
    v-if="due?.overdue"
    class="min-w-0 truncate text-sm tabular-nums text-ink-red-5"
  >
    {{ due.text }}
  </span>
  <span v-else-if="due" class="relative min-w-0" @click.stop="open(task)">
    <Tooltip :text="due.tip">
      <span class="block truncate text-sm tabular-nums text-ink-gray-5">
        {{ due.text }}
      </span>
    </Tooltip>
  </span>
</template>
