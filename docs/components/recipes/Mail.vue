<script setup>
import { RouterView } from 'vue-router'
import routes from './mail/router'
import { useRecipeRoutes } from './shell/recipeRoutes'

// The mail app: one responsive screen for desktop and phone. A mailbox, a
// label or a search is a path; an open conversation adds its id.
useRecipeRoutes(routes)
</script>

<template>
  <RouterView />
</template>
