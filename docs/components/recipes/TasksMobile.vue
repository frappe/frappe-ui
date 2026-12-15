<script setup>
import { RouterView } from 'vue-router'
import { useRecipeRoutes } from './shell/recipeRoutes'
import { useRecipeState } from './shell/recipeState'
import { list, viewers } from './tasks/lib/tasks'
import TasksMobilePage from './tasks/pages/TasksMobile.vue'

// The phone's task list. A task pushes its own page, with Back in the header.
useRecipeRoutes([
  { path: '/', component: TasksMobilePage },
  { path: '/tasks/:id', component: TasksMobilePage, props: true },
])

// Who is looking at the list. Noor has no tasks yet; Leo's are all done.
list.viewer = useRecipeState('Viewing as', viewers).value
</script>

<template>
  <div class="h-screen w-full overflow-hidden bg-surface-base">
    <RouterView />
  </div>
</template>
