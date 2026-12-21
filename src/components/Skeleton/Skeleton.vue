<template>
  <div
    class="fui-skeleton animate-pulse bg-surface-gray-3"
    aria-hidden="true"
  />
</template>

<style>
/* :where() keeps this at zero specificity, so any radius class on the element
   (rounded-full, rounded-none, rounded-8) wins whatever the stylesheet order. */
:where(.fui-skeleton) {
  border-radius: var(--radius-3);
}
</style>
