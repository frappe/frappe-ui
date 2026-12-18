<script setup lang="ts">
import { computed, ref } from 'vue'
import { Alert, Dialog } from 'frappe-ui'
import { byId, type BatchResult } from '../state'
import { nodeIcon, nodeTint } from '../lib/files'

const props = defineProps<{ result: BatchResult | null; verb: string }>()
defineEmits<{ dismiss: [] }>()
const details = ref(false)

const single = computed(() =>
  props.result?.failed.length === 1 ? props.result.failed[0] : undefined,
)
const title = computed(() => {
  const r = props.result
  if (!r) return ''
  const failed = r.failed.length
  if (!r.ok.length && failed === 1)
    return `Could not ${props.verb} “${byId(r.failed[0].id)?.title ?? 'this item'}”`
  if (!r.ok.length) return `Could not ${props.verb} ${failed} items`
  return `${r.ok.length} ${r.ok.length === 1 ? 'item' : 'items'} ${props.verb}d. ${failed} could not be ${props.verb}d`
})
</script>

<template>
  <Alert
    v-if="result?.failed.length"
    :title="title"
    :description="single?.message"
    theme="amber"
    :primary-action="
      single ? undefined : { label: 'Details', onClick: () => (details = true) }
    "
    dismissible
    @dismiss="$emit('dismiss')"
  />
  <Dialog v-model:open="details" title="Items that failed" size="lg">
    <ul class="max-h-[60vh] divide-y divide-outline-gray-1 overflow-y-auto">
      <li
        v-for="failure in result?.failed"
        :key="failure.id"
        class="flex gap-3 py-3"
      >
        <span
          v-if="byId(failure.id)"
          class="mt-0.5 size-4 shrink-0"
          :class="[nodeIcon(byId(failure.id)!), nodeTint(byId(failure.id)!)]"
          aria-hidden="true"
        />
        <div class="min-w-0 flex-1">
          <p class="truncate text-base-medium text-ink-gray-8">
            {{ byId(failure.id)?.title ?? 'An item' }}
          </p>
          <p class="mt-1 text-p-sm text-ink-red-7">{{ failure.message }}</p>
        </div>
      </li>
    </ul>
  </Dialog>
</template>
