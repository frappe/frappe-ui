<script setup lang="ts">
import { computed } from 'vue'
import { Dialog } from 'frappe-ui'
import { byId, grants, sizeOf, trailOf } from '../state'
import { GROUPS, personOf } from '../data'
import {
  formatBytes,
  formatDate,
  nodeIcon,
  nodeTint,
  typeLabel,
} from '../lib/files'

const props = defineProps<{ node: string | null }>()
const open = defineModel<boolean>('open', { required: true })

const row = computed(() => (props.node ? byId(props.node) : null))
const summary = computed(() => {
  const r = row.value
  if (!r) return ''
  return r.kind === 'file'
    ? `${typeLabel(r)} · ${formatBytes(r.size)}`
    : typeLabel(r)
})
const sharedWith = computed(() => {
  const r = row.value
  if (!r) return 'Not shared'
  const names = (grants.value[r.id] ?? []).map((g) => {
    if (g.principal.startsWith('user:'))
      return personOf(g.principal.slice(5)).full_name
    if (g.principal.startsWith('group:'))
      return GROUPS.find((x) => x.id === g.principal.slice(6))?.name ?? 'Group'
    return '1 share link'
  })
  return names.join(', ') || 'Not shared'
})
const fields = computed(() => {
  const r = row.value
  if (!r) return []
  return [
    {
      label: 'Location',
      value:
        trailOf(r.id)
          .slice(0, -1)
          .map((n) => n.title)
          .join(' / ') ||
        (r.space === 'shared' ? 'Shared with me' : 'My files'),
    },
    { label: 'Owner', value: personOf(r.owner).full_name },
    { label: 'Created', value: formatDate(r.creation) },
    { label: 'Modified', value: formatDate(r.modified) },
    { label: 'Shared with', value: sharedWith.value },
  ]
})
</script>

<template>
  <Dialog v-model:open="open" title="Details" size="md">
    <div v-if="row">
      <div class="flex items-center gap-3">
        <span
          class="flex size-10 shrink-0 items-center justify-center rounded-5 bg-surface-gray-2"
          aria-hidden="true"
        >
          <span :class="[nodeIcon(row), nodeTint(row), 'size-5']" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="break-words text-p-lg-semibold text-ink-gray-8">
            {{ row.title }}
          </p>
          <p class="mt-1.5 text-sm text-ink-gray-5">
            {{
              row.kind === 'folder'
                ? `Folder · ${formatBytes(sizeOf(row))}`
                : summary
            }}
          </p>
        </div>
      </div>
      <dl
        class="mt-5 grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-3 border-t border-outline-gray-1 pt-5 text-p-base"
      >
        <template v-for="field in fields" :key="field.label">
          <dt class="text-ink-gray-5">{{ field.label }}</dt>
          <dd class="break-words text-ink-gray-8">{{ field.value }}</dd>
        </template>
      </dl>
    </div>
  </Dialog>
</template>
