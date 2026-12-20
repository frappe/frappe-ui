<script setup lang="ts">
import { ref } from 'vue'
import { Avatar, Button, Icon, Tooltip } from 'frappe-ui'
import { Kanban, KanbanCard, KanbanCards, KanbanColumn } from 'frappe-ui/kanban'
import type {
  KanbanColumnProps,
  KanbanColumnValue,
  KanbanItem,
} from 'frappe-ui/kanban'

const columns: KanbanColumnProps[] = [
  { value: 'New', label: 'New', color: 'gray' },
  { value: 'Won', label: 'Won', color: 'green' },
]

// prettier-ignore
const leads = ref<KanbanItem[]>([
  { name: 'L-101', lead: 'Priya Nair', org: 'Northwind Traders', email: 'priya@northwind.io', phone: '+91 98450 12873', value: 18400, owner: 'Asha Rao', stage: 'New' },
  { name: 'L-102', lead: 'Daniel Okafor-Whitfield', org: 'Kettle & Pine Coffee Roasters International', email: 'daniel.okafor-whitfield@kettleandpine.com', phone: '+44 20 7946 0321', value: 9800, owner: 'Mei Lin', stage: 'New' },
  { name: 'L-103', lead: 'Sana Qureshi', org: 'Orbit Labs', email: 'sana@orbitlabs.dev', phone: '+1 415 555 0142', value: 73500, owner: 'Rahul Mehta', stage: 'New' },
  { name: 'L-104', lead: 'Lukas Brandt', org: 'Blue Harbor Logistics', email: 'l.brandt@blueharbor.de', phone: '+49 30 901820', value: 42000, owner: 'Rahul Mehta', stage: 'New' },
  { name: 'L-105', lead: 'Mei Tanaka', org: 'Fernwood Dental', email: 'mei@fernwooddental.jp', phone: '+81 3 5550 1234', value: 6200, owner: 'Asha Rao', stage: 'New' },
  { name: 'L-107', lead: 'Grace Okafor', org: 'Saltmarsh Hotels', email: 'grace@saltmarsh.co.uk', phone: '+44 161 496 0754', value: 58200, owner: 'Rahul Mehta', stage: 'Won' },
  { name: 'L-108', lead: 'Elena Petrova', org: 'Lumen Clinics', email: 'elena.petrova@lumenclinics.com', phone: '+1 212 555 0198', value: 24900, owner: 'Asha Rao', stage: 'Won' },
  { name: 'L-109', lead: 'Ravi Menon', org: 'Cedar Hill School', email: 'ravi.menon@cedarhill.edu', phone: '+91 80 4123 5567', value: 12750, owner: 'Mei Lin', stage: 'Won' },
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
      email: 'Not added',
      phone: 'Not added',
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
        <template #header-actions>
          <Tooltip text="Add lead">
            <Button
              variant="ghost"
              size="xs"
              icon="lucide-plus"
              label="Add lead"
              @click="addLead(column.value)"
            />
          </Tooltip>
        </template>
        <KanbanCards v-slot="{ item }">
          <KanbanCard :item="item">
            <!-- Cancels the card's padding, so the head's rule spans it. -->
            <div class="-m-3 pb-3">
              <div
                class="flex h-11 items-center gap-2 border-b px-3.5 dark:border-outline-gray-2"
              >
                <Avatar :label="item.lead" size="xs" class="shrink-0" />
                <span
                  class="min-w-0 flex-1 truncate text-base-medium text-ink-gray-7"
                >
                  {{ item.lead }}
                </span>
                <span class="shrink-0 text-base tabular-nums text-ink-gray-7">
                  {{ money(item.value) }}
                </span>
              </div>
              <div
                class="mt-2.5 flex flex-col gap-3.5 px-4 text-base text-ink-gray-6"
              >
                <div class="flex h-4 items-center gap-2">
                  <Icon
                    icon="lucide-building-2"
                    class="size-4 shrink-0 text-ink-gray-5"
                  />
                  <span class="min-w-0 truncate">{{ item.org }}</span>
                </div>
                <div class="flex h-4 items-center gap-2">
                  <Icon
                    icon="lucide-mail"
                    class="size-4 shrink-0 text-ink-gray-5"
                  />
                  <span class="min-w-0 truncate">{{ item.email }}</span>
                </div>
                <div class="flex h-4 items-center gap-2">
                  <Icon
                    icon="lucide-phone"
                    class="size-4 shrink-0 text-ink-gray-5"
                  />
                  <span class="min-w-0 truncate">{{ item.phone }}</span>
                </div>
                <div class="flex h-4 items-center gap-2">
                  <Icon
                    icon="lucide-user"
                    class="size-4 shrink-0 text-ink-gray-5"
                  />
                  <Avatar :label="item.owner" size="xs" class="shrink-0" />
                  <span class="min-w-0 truncate">{{ item.owner }}</span>
                </div>
              </div>
            </div>
          </KanbanCard>
        </KanbanCards>
      </KanbanColumn>
    </Kanban>
  </div>
</template>
