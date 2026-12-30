<script setup lang="ts">
import { computed } from 'vue'
import { Progress } from 'frappe-ui'
import { QUOTA, usedFor, driveEmpty } from '../state'
import { formatBytes } from '../lib/files'

const NEAR_FULL = 0.9
const used = computed(() => usedFor(driveEmpty.value))
const percent = computed(() =>
  used.value > 0 ? Math.min(100, Math.max(1, (used.value / QUOTA) * 100)) : 0,
)
const level = computed(() => {
  const share = used.value / QUOTA
  return share >= 1 ? 'full' : share >= NEAR_FULL ? 'near' : 'ok'
})
// Progress has no theme, so the fill colour is set through its progressbar's child.
const FILL = {
  ok: '[&_[role=progressbar]>*]:bg-surface-gray-7',
  near: '[&_[role=progressbar]>*]:bg-surface-amber-6',
  full: '[&_[role=progressbar]>*]:bg-surface-red-6',
} as const
const label = computed(
  () => `${formatBytes(used.value)} of ${formatBytes(QUOTA)} used`,
)
</script>

<template>
  <div
    class="flex flex-col gap-2 rounded-4 px-2 py-2"
    role="group"
    :aria-label="`Storage: ${label}`"
  >
    <Progress
      :value="percent"
      size="md"
      class="[&_[role=progressbar]]:bg-surface-gray-3"
      :class="FILL[level]"
      aria-hidden="true"
    />
    <span class="text-xs text-ink-gray-5">{{ label }}</span>
  </div>
</template>
