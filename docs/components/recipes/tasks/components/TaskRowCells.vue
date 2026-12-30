<script setup>
import { ListCell } from 'frappe-ui/list'
import { isFinished } from '../lib/tasks'
import TaskAssignees from './TaskAssignees.vue'
import TaskDue from './TaskDue.vue'
import TaskLabels from './TaskLabels.vue'
import TaskOpen from './TaskOpen.vue'
import TaskPropertyMenu from './TaskPropertyMenu.vue'
import TaskRowMeta from './TaskRowMeta.vue'

// The cells of one dense row: status, id, title with its labels flowing after
// it, priority, due and assignees. The status and priority menus are 28px
// buttons that hang 6px into the gaps (-mx-1.5), so the icon sits exactly on
// the 16px column edge, in line with the group header's icon above it.
// Below `md` the grid has two tracks and the cells that don't fit hide;
// TaskRowMeta carries their content under the title.
defineProps({ task: { type: Object, required: true } })
</script>

<template>
  <TaskOpen :task="task" />
  <ListCell>
    <TaskPropertyMenu :task="task" field="status" class="-mx-1.5" />
  </ListCell>
  <ListCell class="max-md:hidden">
    <span class="text-sm tabular-nums text-ink-gray-5">#{{ task.id }}</span>
  </ListCell>
  <ListCell>
    <div
      class="flex min-w-0 flex-1 flex-col md:flex-row md:items-center md:gap-2"
    >
      <span
        class="min-w-0 text-base-medium max-md:line-clamp-2 md:truncate"
        :class="isFinished(task) ? 'text-ink-gray-5' : 'text-ink-gray-8'"
      >
        {{ task.title }}
      </span>
      <TaskLabels :task="task" class="max-md:hidden" />
      <TaskRowMeta :task="task" />
    </div>
  </ListCell>
  <ListCell class="max-md:hidden">
    <TaskPropertyMenu :task="task" field="priority" class="-mx-1.5" />
  </ListCell>
  <ListCell class="max-md:hidden">
    <TaskDue :task="task" />
  </ListCell>
  <ListCell class="justify-end max-md:hidden">
    <TaskAssignees :task="task" />
  </ListCell>
</template>
