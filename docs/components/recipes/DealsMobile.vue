<script setup>
import { RouterView } from 'vue-router'
import { useRecipeRoutes } from './shell/recipeRoutes'
import DealsMobilePage from './deals/pages/DealsMobile.vue'

// The phone's pipeline. A card pushes the deal's page in the same shell.
useRecipeRoutes([
  { path: '/', component: DealsMobilePage },
  { path: '/deals/:id', component: DealsMobilePage, props: true },
])
</script>

<template>
  <div class="h-screen w-full overflow-hidden bg-surface-base">
    <RouterView />
  </div>
</template>
