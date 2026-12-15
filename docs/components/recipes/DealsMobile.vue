<script setup>
import { RouterView } from 'vue-router'
import { useRecipeRoutes } from './shell/recipeRoutes'
import DealsPage from './deals/pages/DealsDesktop.vue'
import DealsMobilePage from './deals/pages/DealsMobile.vue'

// The phone's pipeline. A card opens the deal's page, which is responsive.
useRecipeRoutes([
  { path: '/', component: DealsMobilePage },
  { path: '/deals/:id', component: DealsPage, props: true },
])
</script>

<template>
  <div class="h-screen w-full overflow-hidden bg-surface-base">
    <RouterView />
  </div>
</template>
