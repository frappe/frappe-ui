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
import face1 from './assets/face-1.png'
import face4 from './assets/face-4.png'
import face5 from './assets/face-5.png'
import face7 from './assets/face-7.png'
import face9 from './assets/face-9.png'
import face11 from './assets/face-11.png'
import gumroad from './assets/logo-gumroad.png'
import attentive from './assets/logo-attentive.png'
import evergreen from './assets/logo-evergreen.png'
import dropbox from './assets/logo-dropbox.png'
import hourglass from './assets/logo-hourglass.png'
import miro from './assets/logo-miro.png'
import zapier from './assets/logo-zapier.png'
import figma from './assets/logo-figma.png'
import onePassword from './assets/logo-1password.png'
import cooper from './assets/logo-cooper.png'

type Status =
  | 'Open'
  | 'Contacted'
  | 'Nurture'
  | 'Qualified'
  | 'Unqualified'
  | 'Junk'

const statusDot: Record<Status, string> = {
  Open: 'bg-surface-gray-6',
  Contacted: 'bg-surface-amber-6',
  Nurture: 'bg-surface-blue-6',
  Qualified: 'bg-surface-green-6',
  Unqualified: 'bg-surface-red-6',
  Junk: 'bg-surface-violet-6',
}

const leads = ref([
  {
    name: '1',
    person: 'Jenny Wilson',
    face: face9,
    org: 'Gumroad',
    logo: gumroad,
    status: 'Open' as Status,
    modified: '2 days ago',
    days: 2,
  },
  {
    name: '2',
    person: 'Mariana Rodriguez',
    face: face5,
    org: 'Attentive',
    logo: attentive,
    status: 'Contacted' as Status,
    modified: '1 week ago',
    days: 7,
  },
  {
    name: '3',
    person: 'Sophie Chen',
    face: face11,
    org: 'Evergreen',
    logo: evergreen,
    status: 'Nurture' as Status,
    modified: '3 days ago',
    days: 3,
  },
  {
    name: '4',
    person: 'David Lee',
    face: face7,
    org: 'Dropbox',
    logo: dropbox,
    status: 'Qualified' as Status,
    modified: '4 days ago',
    days: 4,
  },
  {
    name: '5',
    person: 'Maria Gomez',
    face: face5,
    org: 'Hourglass',
    logo: hourglass,
    status: 'Unqualified' as Status,
    modified: '5 days ago',
    days: 5,
  },
  {
    name: '6',
    person: 'Anika Sharma',
    face: face5,
    org: 'Miro',
    logo: miro,
    status: 'Nurture' as Status,
    modified: '6 days ago',
    days: 6,
  },
  {
    name: '7',
    person: 'Liam Brown',
    face: face4,
    org: 'Zapier',
    logo: zapier,
    status: 'Junk' as Status,
    modified: '1 week ago',
    days: 7,
  },
  {
    name: '8',
    person: 'Daniel Kim',
    face: face11,
    org: 'Figma',
    logo: figma,
    status: 'Contacted' as Status,
    modified: '1 week ago',
    days: 7,
  },
  {
    name: '9',
    person: 'Nina Lee',
    face: face5,
    org: '1password',
    logo: onePassword,
    status: 'Open' as Status,
    modified: '8 days ago',
    days: 8,
  },
  {
    name: '10',
    person: 'Avery Clark',
    face: face1,
    org: 'Cooper',
    logo: cooper,
    status: 'Qualified' as Status,
    modified: '9 days ago',
    days: 9,
  },
])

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
       fixed-height box, in an app usually the page. -->
  <div class="h-96 w-full overflow-y-auto">
    <List
      v-model:selection="selection"
      class="list-row-px-2"
      :columns="{
        base: ['minmax(0,1fr)', '8rem'],
        md: ['minmax(0,1fr)', '9rem', '8rem', '7.5rem'],
      }"
      :row-height="40"
      selectable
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
        <ListHeaderCell class="max-md:hidden">Status</ListHeaderCell>
        <ListHeaderCellSort
          class="max-md:hidden"
          :direction="directionFor('days')"
          @click="toggleSort('days')"
        >
          Last modified
        </ListHeaderCellSort>
      </ListHeader>
      <ListRows :items="sortedLeads" v-slot="{ item: lead, value }">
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
          <ListCell class="gap-2 max-md:hidden">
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
          <ListCell class="max-md:hidden">
            <span class="truncate text-base text-ink-gray-6">{{
              lead.modified
            }}</span>
          </ListCell>
        </ListRow>
      </ListRows>
      <ListSelectionBar
        :total="leads.length"
        @select-all="selection = leads.map((l) => l.name)"
      >
        <template #actions>
          <Dropdown :options="assignOptions" side="top">
            <Button variant="ghost" icon-left="lucide-user-plus">Assign</Button>
          </Dropdown>
          <Button
            variant="ghost"
            theme="red"
            icon-left="lucide-trash-2"
            @click="deleteSelected"
          >
            Delete
          </Button>
        </template>
      </ListSelectionBar>
    </List>
  </div>
</template>
