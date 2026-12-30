<script setup>
import { RouterView } from 'vue-router'
import { useRecipeRoutes } from './shell/recipeRoutes'
import { useRecipeState } from './shell/recipeState'
import { list, viewers } from './tasks/lib/tasks'
import TasksPage from './tasks/pages/TasksDesktop.vue'

// The task list, and a task's page in its place at /tasks/:id.
useRecipeRoutes([
  { path: '/', component: TasksPage },
  { path: '/tasks/:id', component: TasksPage, props: true },
])

// Who is looking at the list. Noor has no tasks yet; Leo's are all done.
list.viewer = useRecipeState('Viewing as', viewers).value
</script>

<template>
  <div class="h-screen w-full overflow-hidden bg-surface-base">
    <RouterView />
  </div>
</template>
