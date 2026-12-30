<script setup>
import { Button, EmptyState } from 'frappe-ui'
</script>

<template>
  <EmptyState
    class="w-full max-w-md"
    icon="lucide-search"
    title="No sites match your filters"
    description="Try a different search or clear the filters."
  >
    <template #actions>
      <Button variant="subtle" label="Clear filters" />
    </template>
  </EmptyState>
</template>
