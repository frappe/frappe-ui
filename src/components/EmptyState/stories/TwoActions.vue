<script setup>
import { Button, EmptyState } from 'frappe-ui'
</script>

<template>
  <EmptyState
    class="w-full max-w-md"
    icon="lucide-cloud-upload"
    title="No backups yet"
    description="Back up your site now, or restore from a file you already have."
  >
    <template #actions>
      <Button variant="solid" size="sm" label="Create backup" />
      <Button variant="outline" size="sm" label="Restore from file" />
    </template>
  </EmptyState>
</template>
