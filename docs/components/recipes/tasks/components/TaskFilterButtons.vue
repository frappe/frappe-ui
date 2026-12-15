<script setup>
import { Button } from 'frappe-ui'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import {
  activeFilters,
  clearFilters,
  emptyKind,
  filterFields,
  filterKeys,
  list,
  statusLabel,
} from '../lib/tasks'
import { fieldIcon, valueOptions } from '../lib/taskFilters'

// One subtle button per filter, in the toolbar. Unset it reads the field's
// name; set it reads the value. A Clear entry sits last in its
// menu while it is set.
const textOf = (field) => {
  const value = list.filters[field]
  if (!value) return filterFields[field]
  return field === 'status' ? statusLabel(value) : value
}
const optionsOf = (field) => [
  ...valueOptions(field),
  ...(list.filters[field]
    ? [
        {
          label: 'Clear',
          icon: 'lucide-x',
          onClick: () => (list.filters[field] = ''),
        },
      ]
    : []),
]
</script>

<template>
  <div class="flex items-center gap-1">
    <PhoneDropdown
      v-for="field in filterKeys"
      :key="field"
      :options="optionsOf(field)"
    >
      <Button
        variant="subtle"
        :icon-left="fieldIcon[field]"
        :label="textOf(field)"
        icon-right="lucide-chevron-down"
        class="shrink-0"
      />
    </PhoneDropdown>
    <!-- While the list is empty, its empty state carries this button. -->
    <Button
      v-if="activeFilters.length && !emptyKind"
      variant="ghost"
      class="shrink-0"
      label="Clear filters"
      @click="clearFilters"
    />
  </div>
</template>
