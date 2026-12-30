<script setup>
import { RouterView } from 'vue-router'
import { useRecipeRoutes } from './shell/recipeRoutes'
import TicketsPage from './tickets/pages/TicketsDesktop.vue'

// The ticket list, and a ticket's page in its place at /tickets/:id. One responsive screen for desktop and phone.
useRecipeRoutes([
  { path: '/', component: TicketsPage },
  { path: '/tickets/:id', component: TicketsPage, props: true },
])
</script>

<template>
  <div class="h-screen w-full overflow-hidden bg-surface-base">
    <RouterView />
  </div>
</template>
