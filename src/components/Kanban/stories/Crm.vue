<script setup lang="ts">
import { ref } from 'vue'
import {
  Avatar,
  Button,
  Kanban,
  KanbanCard,
  KanbanCards,
  KanbanColumn,
} from 'frappe-ui'
import type {
  KanbanColumnProps,
  KanbanColumnValue,
  KanbanItem,
} from 'frappe-ui'

const columns: KanbanColumnProps[] = [
  { value: 'New', label: 'New', color: 'gray' },
  { value: 'Proposal', label: 'Proposal', color: 'violet' },
  { value: 'Won', label: 'Won', color: 'green' },
]

// prettier-ignore
const leads = ref<KanbanItem[]>([
  { name: 'L-101', lead: 'Priya Nair', org: 'Northwind Traders', value: 18400, owner: 'Asha Rao', stage: 'New' },
  { name: 'L-102', lead: 'Daniel Okafor-Whitfield', org: 'Kettle & Pine Coffee Roasters International', value: 9800, owner: 'Mei Lin', stage: 'New' },
  { name: 'L-103', lead: 'Sana Qureshi', org: 'Orbit Labs', value: 73500, owner: 'Rahul Mehta', stage: 'New' },
  { name: 'L-104', lead: 'Lukas Brandt', org: 'Blue Harbor Logistics', value: 42000, owner: 'Rahul Mehta', stage: 'New' },
  { name: 'L-105', lead: 'Mei Tanaka', org: 'Fernwood Dental', value: 6200, owner: 'Asha Rao', stage: 'New' },
  { name: 'L-106', lead: 'Omar Haddad', org: 'Granite Works', value: 31000, owner: 'Mei Lin', stage: 'Proposal' },
  { name: 'L-107', lead: 'Grace Okafor', org: 'Saltmarsh Hotels', value: 58200, owner: 'Rahul Mehta', stage: 'Proposal' },
  { name: 'L-108', lead: 'Elena Petrova', org: 'Lumen Clinics', value: 24900, owner: 'Asha Rao', stage: 'Won' },
  { name: 'L-109', lead: 'Ravi Menon', org: 'Cedar Hill School', value: 12750, owner: 'Mei Lin', stage: 'Won' },
])

const money = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)

let next = 110
function addLead(stage: KanbanColumnValue) {
  leads.value = [
    ...leads.value,
    {
      name: `L-${next++}`,
      lead: 'New lead',
      org: 'Unknown organization',
      value: 0,
      owner: 'Asha Rao',
      stage,
    },
  ]
}
</script>

<template>
  <div class="h-[440px] w-full">
    <Kanban v-model:items="leads" group-by="stage" item-key="name">
      <KanbanColumn
        v-for="column in columns"
        :key="column.value"
        v-bind="column"
      >
        <KanbanCards v-slot="{ item }">
          <KanbanCard :item="item">
            <div class="truncate text-base-medium text-ink-gray-9">
              {{ item.lead }}
            </div>
            <div class="truncate text-sm text-ink-gray-5">{{ item.org }}</div>
            <div class="mt-3 flex items-center justify-between gap-2">
              <span class="text-sm-medium tabular-nums text-ink-gray-8">
                {{ money(item.value) }}
              </span>
              <Avatar :label="item.owner" size="sm" />
            </div>
          </KanbanCard>
        </KanbanCards>
        <template #footer>
          <Button
            variant="ghost"
            icon-left="lucide-plus"
            label="Add lead"
            class="w-full justify-start"
            @click="addLead(column.value)"
          />
        </template>
      </KanbanColumn>
    </Kanban>
  </div>
</template>
