<script setup>
import { list } from '../lib/tasks'
import TaskFeedGroups from './TaskFeedGroups.vue'
import TaskListFrame from './TaskListFrame.vue'

// The task list: dense rows on dividers, ordered by due date inside each group,
// so what needs attention comes first. It opens grouped by status; Display
// still offers Due (Overdue, Today, This week, Later, No date).
list.groupBy = 'status'
list.orderBy = 'due'
</script>

<template>
  <TaskListFrame>
    <TaskFeedGroups />
  </TaskListFrame>
</template>
