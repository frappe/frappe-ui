<script setup>
import { Button, ButtonGroup, Dropdown } from 'frappe-ui'

const options = [
  { label: 'Excel (.xlsx)', icon: 'lucide-file-spreadsheet' },
  { label: 'PDF', icon: 'lucide-file-text' },
  { label: 'Copy as table', icon: 'lucide-clipboard' },
]
</script>

<template>
  <div
    class="flex w-full max-w-[640px] items-center gap-3 rounded-6 border border-outline-gray-1 bg-surface-base px-4 py-3"
  >
    <div class="min-w-0">
      <div class="text-base font-medium text-ink-gray-8">Sales by region</div>
      <div class="text-sm text-ink-gray-5">Oct 1 – Dec 31, 2026</div>
    </div>
    <ButtonGroup class="ms-auto">
      <Button
        variant="outline"
        icon-left="lucide-download"
        label="Export CSV"
      />
      <Dropdown :options="options" align="end">
        <Button
          variant="outline"
          icon="lucide-chevron-down"
          aria-label="More export formats"
        />
      </Dropdown>
    </ButtonGroup>
  </div>
</template>
