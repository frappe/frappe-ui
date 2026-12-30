<template>
  <div
    data-slot="list-cell"
    :role="context?.hasHeader.value ? 'cell' : undefined"
    :data-reveal="reveal"
    class="flex min-w-0 items-center"
  >
    <slot />
  </div>
</template>

<script setup lang="ts">
import { useListContext } from './list-context'

defineProps<{
  /**
   * `hover` hides the cell's content until the row is hovered or holds
   * keyboard focus, keeping its space so nothing shifts. It stays visible
   * while a menu opened from it is open, and always on touch screens.
   */
  reveal?: 'hover'
}>()

defineSlots<{
  /** The cell's content. */
  default?: () => unknown
}>()

const context = useListContext()
</script>
