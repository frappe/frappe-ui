<script setup lang="ts">
import { Button, EmptyState } from 'frappe-ui'
import type { Knob } from 'frappe-ui/vitepress'

const knobs: Knob[] = [
  { name: 'title', type: 'text', default: 'No backups yet' },
  {
    name: 'description',
    type: 'text',
    default:
      'The first automatic backup runs tonight at 2 AM. You can also back up now.',
  },
  {
    name: 'variant',
    type: 'tabs',
    default: 'outline',
    options: [
      { label: 'outline', value: 'outline' },
      { label: 'ghost', value: 'ghost' },
    ],
  },
  { name: 'icon', type: 'switch', default: true },
  { name: 'actions', type: 'switch', default: true },
]

function buildCode(v: Record<string, any>) {
  const attrs = [`title="${v.title}"`]
  if (v.description) attrs.push(`description="${v.description}"`)
  if (v.variant !== 'outline') attrs.push(`variant="${v.variant}"`)
  if (v.icon) attrs.push('icon="lucide-database-backup"')
  if (!v.actions)
    return ['<EmptyState', ...attrs.map((a) => '  ' + a), '/>'].join('\n')
  return [
    '<EmptyState',
    ...attrs.map((a) => '  ' + a),
    '>',
    '  <template #actions>',
    '    <Button variant="solid" label="Back up now" />',
    '  </template>',
    '</EmptyState>',
  ].join('\n')
}
</script>

<template>
  <PlaygroundFrame :knobs="knobs" :code="buildCode" :dots="false">
    <template #preview="{ values }">
      <EmptyState
        class="w-full"
        :title="values.title"
        :description="values.description"
        :variant="values.variant"
        :icon="values.icon ? 'lucide-database-backup' : undefined"
      >
        <template v-if="values.actions" #actions>
          <Button variant="solid" label="Back up now" />
        </template>
      </EmptyState>
    </template>
  </PlaygroundFrame>
</template>
