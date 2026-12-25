<script setup lang="ts">
import { computed, ref } from 'vue'
import { Avatar, Button, Dropdown } from 'frappe-ui'
import {
  List,
  ListCell,
  ListHeader,
  ListHeaderCell,
  ListHeaderCellSort,
  ListRow,
  ListRows,
  ListSelectionBar,
} from 'frappe-ui/list'
import { leads as initialLeads, statusDot } from './leads'

const leads = ref([...initialLeads])

const selection = ref<string[]>([])

type Field = 'person' | 'org' | 'days'
const sortField = ref<Field>('person')
const sortDirection = ref<'asc' | 'desc'>('asc')

function toggleSort(field: Field) {
  if (sortField.value === field) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortField.value = field
    sortDirection.value = 'asc'
  }
}

function directionFor(field: Field) {
  return sortField.value === field ? sortDirection.value : null
}

const sortedLeads = computed(() => {
  const factor = sortDirection.value === 'asc' ? 1 : -1
  const field = sortField.value
  return [...leads.value].sort((a, b) =>
    field === 'days'
      ? factor * (a.days - b.days)
      : factor * a[field].localeCompare(b[field]),
  )
})

const assignOptions = ['Avinash Goel', 'Rahul Sharma', 'Elena Petrova'].map(
  (person) => ({ label: person, onClick: () => (selection.value = []) }),
)

function deleteSelected() {
  leads.value = leads.value.filter(
    (lead) => !selection.value.includes(lead.name),
  )
  selection.value = []
}
</script>

<template>
  <!-- The bar floats at the bottom of the nearest scroll area: here a
       fixed-height box, in an app usually the page. The box also scrolls
       sideways on a phone; as a size container it gives the bar its own width
       (100cqw), so the bar stays in view while the columns scroll. -->
  <div class="h-96 w-full overflow-auto [container-type:inline-size]">
    <List
      v-model:selection="selection"
      class="min-w-[39rem] list-row-px-2"
      :columns="['minmax(0,1fr)', '9rem', '8rem', '7.5rem']"
      :row-height="40"
      selectable="long-press"
    >
      <ListHeader>
        <ListHeaderCellSort
          :direction="directionFor('person')"
          @click="toggleSort('person')"
        >
          Name
        </ListHeaderCellSort>
        <ListHeaderCellSort
          :direction="directionFor('org')"
          @click="toggleSort('org')"
        >
          Organisation
        </ListHeaderCellSort>
        <ListHeaderCell>Status</ListHeaderCell>
        <ListHeaderCellSort
          :direction="directionFor('days')"
          @click="toggleSort('days')"
        >
          Last modified
        </ListHeaderCellSort>
      </ListHeader>
      <ListRows :items="sortedLeads">
        <template #default="{ item: lead, value }">
          <ListRow :value="value">
            <ListCell class="gap-2">
              <Avatar size="sm" :image="lead.face" :label="lead.person" />
              <span class="truncate text-base-medium text-ink-gray-8">{{
                lead.person
              }}</span>
            </ListCell>
            <ListCell class="gap-2">
              <Avatar
                size="sm"
                shape="square"
                :image="lead.logo"
                :label="lead.org"
              />
              <span class="truncate text-base text-ink-gray-6">{{
                lead.org
              }}</span>
            </ListCell>
            <ListCell class="gap-2">
              <span
                class="flex size-4 items-center justify-center"
                aria-hidden="true"
              >
                <span
                  class="size-1.5 rounded-full"
                  :class="statusDot[lead.status]"
                />
              </span>
              <span class="truncate text-base text-ink-gray-6">{{
                lead.status
              }}</span>
            </ListCell>
            <ListCell>
              <span class="truncate text-base text-ink-gray-6">{{
                lead.modified
              }}</span>
            </ListCell>
          </ListRow>
        </template>
        <template #empty>
          <div class="flex flex-col items-center gap-1 py-24 text-center">
            <p class="text-base-medium text-ink-gray-8">No leads yet</p>
            <p class="text-p-base text-ink-gray-5">New leads show up here.</p>
          </div>
        </template>
      </ListRows>
      <ListSelectionBar
        class="start-0 w-[100cqw]"
        :total="leads.length"
        @select-all="selection = leads.map((l) => l.name)"
      >
        <!-- Icons only on a phone, so every action fits. -->
        <template #actions>
          <Dropdown :options="assignOptions" side="top">
            <Button
              class="max-sm:gap-0 max-sm:px-1.5"
              variant="ghost"
              icon-left="lucide-user-plus"
            >
              <span class="max-sm:sr-only">Assign</span>
            </Button>
          </Dropdown>
          <Button
            class="max-sm:gap-0 max-sm:px-1.5"
            variant="ghost"
            theme="red"
            icon-left="lucide-trash-2"
            @click="deleteSelected"
          >
            <span class="max-sm:sr-only">Delete</span>
          </Button>
        </template>
      </ListSelectionBar>
    </List>
  </div>
</template>
