<script setup>
import { statusDot } from '../lib/tickets'

// The status as a dot and a word.
defineProps({ status: { type: String, required: true } })
</script>

<template>
  <span class="flex min-w-0 items-center gap-2">
    <span
      class="size-2 shrink-0 rounded-full"
      :class="statusDot[status]"
      aria-hidden="true"
    />
    <span class="truncate">{{ status }}</span>
  </span>
</template>
