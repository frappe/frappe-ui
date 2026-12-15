<script setup>
import { computed } from 'vue'
import { Button } from 'frappe-ui'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import { inProject, list } from '../lib/tasks'

// How the list is laid out: grouping, order, and whether finished tasks show.
const groupings = [
  { label: 'Status', value: 'status' },
  { label: 'Project', value: 'project' },
  { label: 'Due', value: 'due' },
  { label: 'None', value: 'none' },
]
const orderings = [
  { label: 'Priority', value: 'priority' },
  { label: 'Due date', value: 'due' },
  { label: 'Updated', value: 'updated' },
]
const options = computed(() => [
  {
    group: 'Group by',
    options: groupings
      .filter((g) => !(inProject.value && g.value === 'project'))
      .map((g) => ({
        label: g.label,
        selected: list.groupBy === g.value,
        onClick: () => (list.groupBy = g.value),
      })),
  },
  {
    group: 'Order by',
    options: orderings.map((o) => ({
      label: o.label,
      selected: list.orderBy === o.value,
      onClick: () => (list.orderBy = o.value),
    })),
  },
  {
    group: 'Show',
    options: [
      {
        label: 'Show completed',
        switch: true,
        switchValue: list.showCompleted,
        onClick: (value) => (list.showCompleted = value),
      },
    ],
  },
])
</script>

<template>
  <PhoneDropdown :options="options" align="end">
    <Button icon-left="lucide-sliders-horizontal" label="Display" />
  </PhoneDropdown>
</template>
