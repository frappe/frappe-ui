<script setup>
import { Button, EmptyState } from 'frappe-ui'
</script>

<template>
  <EmptyState
    class="w-full max-w-md"
    icon="lucide-database-backup"
    title="No backups yet"
    description="The first automatic backup runs tonight at 2 AM. You can also back up now."
  >
    <template #actions>
      <Button variant="solid" label="Back up now" />
    </template>
  </EmptyState>
</template>
