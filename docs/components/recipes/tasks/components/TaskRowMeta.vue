<script setup>
import { priorityColor, priorityIcon } from '../lib/tasks'
import TaskAssignees from './TaskAssignees.vue'
import TaskDue from './TaskDue.vue'
import TaskLabels from './TaskLabels.vue'

// On a phone a row is one column: the title, then this line of everything the
// wide layout spreads across columns.
defineProps({ task: { type: Object, required: true } })
</script>

<template>
  <div
    class="mt-1 flex min-w-0 items-center gap-2 text-sm text-ink-gray-5 md:hidden"
  >
    <span class="shrink-0 tabular-nums">#{{ task.id }}</span>
    <span
      class="size-4 shrink-0"
      :class="[priorityIcon[task.priority], priorityColor[task.priority]]"
      role="img"
      :aria-label="`${task.priority} priority`"
    />
    <TaskDue :task="task" />
    <TaskLabels :task="task" :max="1" />
    <span class="ml-auto shrink-0">
      <TaskAssignees :task="task" />
    </span>
  </div>
</template>
