<script setup lang="ts">
import { ref } from 'vue'
import {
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
  { value: 'Open', label: 'Open', color: 'red' },
  { value: 'Replied', label: 'Replied', color: 'blue' },
  { value: 'Resolved', label: 'Resolved', color: 'green' },
]

// prettier-ignore
const tickets = ref<KanbanItem[]>([
  { name: 'T-881', subject: 'Invoice PDF cuts off the last line item', customer: 'Northwind Traders', due: 'Overdue 1h', status: 'Open' },
  { name: 'T-884', subject: 'Cannot reset my password from the mobile app after the latest update, the link says it has expired', customer: 'Orbit Labs', due: 'Due in 2h', status: 'Open' },
  { name: 'T-886', subject: 'Add a second admin to our account', customer: 'Fernwood Dental', due: 'Due in 5h', status: 'Open' },
  { name: 'T-879', subject: 'Export to CSV is missing tax columns', customer: 'Granite Works', due: 'Due in 3h', status: 'Replied' },
  { name: 'T-875', subject: 'Webhook retries stop after 3 attempts', customer: 'Blue Harbor Logistics', due: 'Overdue 4h', status: 'Replied' },
  { name: 'T-868', subject: 'Waiting for the customer to confirm the new billing address', customer: 'Cedar Hill School', due: 'Due in 1d', status: 'Open' },
  { name: 'T-860', subject: 'Dark mode flickers on the login page', customer: 'Saltmarsh Hotels', due: 'Due in 2d', status: 'Open' },
  { name: 'T-852', subject: 'Cannot download last month\'s statement', customer: 'Lumen Clinics', status: 'Resolved' },
  { name: 'T-849', subject: 'Change the invoice currency to EUR', customer: 'Kettle & Pine Coffee Roasters', status: 'Resolved' },
])

let next = 890
function addTicket(status: KanbanColumnValue) {
  tickets.value = [
    ...tickets.value,
    {
      name: `T-${next++}`,
      subject: 'New ticket',
      customer: 'Unknown customer',
      due: 'Due in 8h',
      status,
    },
  ]
}
</script>

<template>
  <div class="h-[440px] w-full">
    <Kanban v-model:items="tickets" group-by="status" item-key="name">
      <KanbanColumn
        v-for="column in columns"
        :key="column.value"
        v-bind="column"
      >
        <KanbanCards v-slot="{ item }">
          <KanbanCard :item="item">
            <div class="line-clamp-2 text-base-medium text-ink-gray-9">
              {{ item.subject }}
            </div>
            <div class="mt-2 flex items-center justify-between gap-2">
              <span class="min-w-0 truncate text-sm text-ink-gray-5">
                {{ item.customer }}
              </span>
              <span
                v-if="item.status !== 'Resolved'"
                class="shrink-0 text-sm"
                :class="
                  item.due.startsWith('Overdue')
                    ? 'text-ink-red-4'
                    : 'text-ink-gray-5'
                "
              >
                {{ item.due }}
              </span>
            </div>
          </KanbanCard>
        </KanbanCards>
        <template #footer>
          <Button
            variant="ghost"
            icon-left="lucide-plus"
            label="Add ticket"
            class="w-full justify-start"
            @click="addTicket(column.value)"
          />
        </template>
      </KanbanColumn>
    </Kanban>
  </div>
</template>
