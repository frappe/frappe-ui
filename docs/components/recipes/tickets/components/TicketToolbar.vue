<script setup>
import { Button, TextInput } from 'frappe-ui'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import { assigneeOptions } from '../lib/assigneeOptions'
import TicketAssignee from './TicketAssignee.vue'
import {
  activeFilters,
  clearFilters,
  emptyKind,
  filterFields,
  filterIcon,
  filterKeys,
  filterValues,
  list,
  sorts,
} from '../lib/tickets'

// One subtle button per filter. Unset it reads the field's name; set it reads
// the value, and a Clear entry sits last in its menu. Sort sits at the right.
const textOf = (field) => list.filters[field] || filterFields[field]
const optionsOf = (field) => [
  ...(field === 'assignee'
    ? assigneeOptions({
        selected: list.filters.assignee,
        onPick: (name) => (list.filters.assignee = name || 'Unassigned'),
      })
    : filterValues[field].map((value) => ({
        label: value,
        selected: list.filters[field] === value,
        onClick: () => (list.filters[field] = value),
      }))),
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
const sortOptions = () =>
  sorts.map((s) => ({
    label: s.label,
    selected: list.sort === s.value,
    onClick: () => (list.sort = s.value),
  }))
const sortLabel = () => sorts.find((s) => s.value === list.sort)?.label
</script>

<template>
  <!-- On a phone the row wraps: search and sort share the first line, the
       filters get a scrolling line of their own. -->
  <div class="flex items-center gap-2 pt-5 max-sm:flex-wrap">
    <div class="max-sm:flex-1 sm:w-56 sm:shrink-0">
      <TextInput
        v-model="list.search"
        type="search"
        placeholder="Search tickets"
        aria-label="Search tickets"
      >
        <template #prefix>
          <span
            class="lucide-search size-4 text-ink-gray-5"
            aria-hidden="true"
          />
        </template>
      </TextInput>
    </div>
    <!-- Scrolling clips on both axes, so the row pads 4px on every side (and
         pulls back with the same negative margin) to hold a button's 2px focus
         ring without moving anything. -->
    <div
      class="-m-1 min-w-0 flex-1 overflow-x-auto p-1 max-sm:order-last max-sm:basis-full"
    >
      <div class="flex items-center gap-1">
        <PhoneDropdown
          v-for="field in filterKeys"
          :key="field"
          :options="optionsOf(field)"
        >
          <Button
            variant="subtle"
            :icon-left="
              field === 'assignee' && list.filters.assignee
                ? undefined
                : filterIcon[field]
            "
            :label="textOf(field)"
            icon-right="lucide-chevron-down"
            class="shrink-0"
          >
            <!-- A chosen person shows their avatar in place of the generic icon. -->
            <template
              v-if="field === 'assignee' && list.filters.assignee"
              #prefix
            >
              <TicketAssignee
                :name="
                  list.filters.assignee === 'Unassigned'
                    ? ''
                    : list.filters.assignee
                "
                size="xs"
              />
            </template>
          </Button>
        </PhoneDropdown>
        <!-- While the list is empty, its empty state carries this button. -->
        <Button
          v-if="activeFilters.length && emptyKind !== 'No results'"
          variant="ghost"
          class="shrink-0"
          label="Clear filters"
          @click="clearFilters"
        />
      </div>
    </div>
    <PhoneDropdown :options="sortOptions()" align="end">
      <Button
        icon-left="lucide-arrow-up-down"
        :label="sortLabel()"
        class="shrink-0 max-sm:hidden"
      />
    </PhoneDropdown>
    <PhoneDropdown :options="sortOptions()" align="end">
      <Button
        icon="lucide-arrow-up-down"
        :aria-label="`Sort: ${sortLabel()}`"
        class="shrink-0 sm:hidden"
      />
    </PhoneDropdown>
  </div>
</template>
