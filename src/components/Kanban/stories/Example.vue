<script setup lang="ts">
import { ref } from 'vue'
import {
  Avatar,
  Badge,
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
  { value: 'Lead', label: 'Lead', color: 'gray' },
  { value: 'Qualified', label: 'Qualified', color: 'blue' },
  { value: 'Proposal', label: 'Proposal', color: 'violet' },
  { value: 'Negotiation', label: 'Negotiation', color: 'amber' },
  { value: 'Won', label: 'Won', color: 'green' },
]

const deals = ref<KanbanItem[]>([
  {
    name: 'D-101',
    org: 'Northwind Traders',
    amount: 18400,
    tag: 'Renewal',
    owner: 'Asha Rao',
    stage: 'Lead',
  },
  {
    name: 'D-102',
    org: 'Blue Harbor Logistics',
    amount: 42000,
    tag: 'New',
    owner: 'Rahul Mehta',
    stage: 'Lead',
  },
  {
    name: 'D-103',
    org: 'Fernwood Dental',
    amount: 6200,
    tag: 'Upsell',
    owner: 'Asha Rao',
    stage: 'Lead',
  },
  {
    name: 'D-104',
    org: 'Kettle & Pine Coffee Roasters International',
    amount: 9800,
    tag: 'New',
    owner: 'Mei Lin',
    stage: 'Qualified',
  },
  {
    name: 'D-105',
    org: 'Orbit Labs',
    amount: 73500,
    tag: 'New',
    owner: 'Rahul Mehta',
    stage: 'Qualified',
  },
  {
    name: 'D-106',
    org: 'Cedar Hill School',
    amount: 12750,
    tag: 'Renewal',
    owner: 'Mei Lin',
    stage: 'Proposal',
  },
  {
    name: 'D-107',
    org: 'Granite Works',
    amount: 31000,
    tag: 'Upsell',
    owner: 'Asha Rao',
    stage: 'Proposal',
  },
  {
    name: 'D-108',
    org: 'Saltmarsh Hotels',
    amount: 58200,
    tag: 'New',
    owner: 'Rahul Mehta',
    stage: 'Negotiation',
  },
  {
    name: 'D-109',
    org: 'Lumen Clinics',
    amount: 24900,
    tag: 'Renewal',
    owner: 'Mei Lin',
    stage: 'Won',
  },
])

let next = 110
function addDeal(stage: KanbanColumnValue) {
  deals.value = [
    ...deals.value,
    {
      name: `D-${next++}`,
      org: 'Untitled deal',
      amount: 0,
      tag: 'New',
      owner: 'Asha Rao',
      stage,
    },
  ]
}

const money = (value: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
</script>

<template>
  <div class="h-[460px] w-full">
    <Kanban v-model:items="deals" group-by="stage" item-key="name">
      <KanbanColumn
        v-for="column in columns"
        :key="column.value"
        v-bind="column"
      >
        <KanbanCards v-slot="{ item }">
          <KanbanCard :item="item">
            <div class="flex items-center gap-2">
              <Avatar :label="item.org" size="sm" shape="square" />
              <span
                class="min-w-0 flex-1 truncate text-base-medium text-ink-gray-9"
              >
                {{ item.org }}
              </span>
            </div>
            <div class="mt-2 flex items-center justify-between gap-2">
              <span class="text-base-semibold text-ink-gray-8">
                {{ money(item.amount) }}
              </span>
              <Badge variant="outline" :label="item.tag" />
            </div>
            <div class="mt-2 truncate text-sm text-ink-gray-5">
              {{ item.owner }}
            </div>
          </KanbanCard>
        </KanbanCards>
        <template #footer>
          <Button
            variant="ghost"
            icon-left="lucide-plus"
            label="Add deal"
            class="w-full justify-start"
            @click="addDeal(column.value)"
          />
        </template>
      </KanbanColumn>
    </Kanban>
  </div>
</template>
