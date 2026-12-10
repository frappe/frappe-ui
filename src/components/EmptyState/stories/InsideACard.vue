<script setup>
import { EmptyState } from 'frappe-ui'
</script>

<template>
  <div
    class="w-full max-w-md rounded-6 border border-outline-gray-2 bg-surface-base"
  >
    <div
      class="border-b border-outline-gray-2 px-4 py-3 text-base-medium text-ink-gray-8"
    >
      Recent activity
    </div>
    <EmptyState
      variant="ghost"
      icon="lucide-activity"
      title="No activity yet"
    />
  </div>
</template>
