<script setup lang="ts">
defineProps<{ icon: string; title: string; description?: string }>()
</script>

<template>
  <div
    class="flex min-h-[18rem] flex-col items-center justify-center gap-3 px-6 py-12 text-center"
    role="status"
  >
    <span
      class="flex size-12 items-center justify-center rounded-full bg-surface-gray-2"
      aria-hidden="true"
    >
      <span class="size-5 text-ink-gray-5" :class="icon" />
    </span>
    <div class="max-w-sm space-y-1">
      <p class="text-base-medium text-ink-gray-7">{{ title }}</p>
      <p v-if="description" class="text-p-sm text-ink-gray-5">
        {{ description }}
      </p>
    </div>
    <slot />
  </div>
</template>
