<script setup lang="ts">
import { Button, ButtonGroup, Dropdown } from 'frappe-ui'
import type { Knob } from 'frappe-ui/vitepress'

const knobs: Knob[] = [
  {
    name: 'variant',
    type: 'tabs',
    default: 'subtle',
    options: [
      { label: 'solid', value: 'solid' },
      { label: 'subtle', value: 'subtle' },
      { label: 'outline', value: 'outline' },
      { label: 'ghost', value: 'ghost' },
    ],
  },
  {
    name: 'size',
    type: 'tabs',
    default: 'sm',
    options: [
      { label: 'sm', value: 'sm' },
      { label: 'md', value: 'md' },
      { label: 'lg', value: 'lg' },
    ],
  },
]

const options = [{ label: 'Save as draft' }, { label: 'Save and close' }]

function buildCode(v: Record<string, any>) {
  const attrs = [
    v.variant !== 'subtle' && `variant="${v.variant}"`,
    v.size !== 'sm' && `size="${v.size}"`,
  ].filter(Boolean)
  const a = attrs.length ? ' ' + attrs.join(' ') : ''
  return [
    '<ButtonGroup>',
    `  <Button${a} label="Save" />`,
    '  <Dropdown :options="options">',
    `    <Button${a} icon="lucide-chevron-down" aria-label="More save options" />`,
    '  </Dropdown>',
    '</ButtonGroup>',
  ].join('\n')
}
</script>

<template>
  <PlaygroundFrame :knobs="knobs" :code="buildCode" preview-min-height="120px">
    <template #preview="{ values }">
      <ButtonGroup>
        <Button :variant="values.variant" :size="values.size" label="Save" />
        <Dropdown :options="options">
          <Button
            :variant="values.variant"
            :size="values.size"
            icon="lucide-chevron-down"
            aria-label="More save options"
          />
        </Dropdown>
      </ButtonGroup>
    </template>
  </PlaygroundFrame>
</template>
