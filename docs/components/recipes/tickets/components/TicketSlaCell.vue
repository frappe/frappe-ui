<script setup>
import { computed } from 'vue'
import { Tooltip } from 'frappe-ui'
import { slaRows, slaToneClass } from '../lib/tickets'

// Both SLA clocks in the list, one line each: the first response, then the
// resolution. The wording and colours are the side panel's (slaRows).
const props = defineProps({ ticket: { type: Object, required: true } })
const lines = computed(() => {
  const { first, resolution } = slaRows(props.ticket)
  return [
    { label: 'First response', icon: 'lucide-reply', row: first },
    { label: 'Resolution', icon: 'lucide-circle-check', row: resolution },
  ]
})
</script>

<template>
  <div class="min-w-0 space-y-1.5 leading-tight">
    <Tooltip v-for="line in lines" :key="line.label" :text="line.label">
      <div class="flex items-center gap-1.5">
        <span
          class="size-3.5 shrink-0 text-ink-gray-4"
          :class="line.icon"
          aria-hidden="true"
        />
        <span
          class="truncate text-sm tabular-nums"
          :class="slaToneClass[line.row.tone]"
        >
          {{ line.row.text }}
        </span>
      </div>
    </Tooltip>
  </div>
</template>
