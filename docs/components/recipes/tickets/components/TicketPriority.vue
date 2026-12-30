<script setup>
import PriorityIcon from './PriorityIcon.vue'

// The priority as an icon and a word.
defineProps({ priority: { type: String, required: true } })
</script>

<template>
  <span class="flex min-w-0 items-center gap-2">
    <PriorityIcon :level="priority" />
    <span class="truncate">{{ priority }}</span>
  </span>
</template>
