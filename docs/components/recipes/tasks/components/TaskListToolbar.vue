<script setup>
import TaskDisplayMenu from './TaskDisplayMenu.vue'
import TaskFilterButtons from './TaskFilterButtons.vue'
import TaskScopeTabs from './TaskScopeTabs.vue'

// Three controls in one row: which tasks (scope), which of those (filter) and
// how they're laid out (display). Each filter is a button in the row and shows
// its own state, so there are no chips. On a phone the buttons scroll sideways
// in one row.
</script>

<template>
  <div class="flex flex-wrap items-center gap-x-2 gap-y-2 pt-5">
    <TaskScopeTabs />
    <div
      class="order-last w-full overflow-x-auto sm:order-none sm:w-auto sm:min-w-0 sm:flex-1"
    >
      <TaskFilterButtons />
    </div>
    <div class="ml-auto sm:ml-0">
      <TaskDisplayMenu />
    </div>
  </div>
</template>
