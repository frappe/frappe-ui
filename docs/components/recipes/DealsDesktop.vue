<script setup>
import { RouterView } from 'vue-router'
import { useRecipeRoutes } from './shell/recipeRoutes'
import DealsPage from './deals/pages/DealsDesktop.vue'

// The pipeline, and a deal's page in its place at /deals/:id.
useRecipeRoutes([
  { path: '/', component: DealsPage },
  { path: '/deals/:id', component: DealsPage, props: true },
])
</script>

<template>
  <div class="h-screen w-full overflow-hidden bg-surface-base">
    <RouterView />
  </div>
</template>
