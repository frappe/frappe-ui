<script setup>
// Urgent is an alert square; High, Medium and Low are a signal meter of three,
// two and one bars.
const ICONS = {
  Urgent: 'lucide-octagon-alert',
  High: 'lucide-signal-high',
  Medium: 'lucide-signal-medium',
  Low: 'lucide-signal-low',
}
defineProps({ level: { type: String, required: true } })
</script>

<template>
  <span
    class="size-4 shrink-0 text-ink-gray-6"
    :class="ICONS[level] ?? ICONS.High"
    aria-hidden="true"
  />
</template>
