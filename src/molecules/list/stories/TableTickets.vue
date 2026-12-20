<script setup lang="ts">
import { ref } from 'vue'
import { Badge } from 'frappe-ui'
import {
  List,
  ListCell,
  ListHeader,
  ListHeaderCell,
  ListRow,
  ListRows,
} from 'frappe-ui/list'

type Status =
  | 'New'
  | 'Resolved'
  | 'Awaiting approval'
  | 'Quotation sent'
  | 'Closed'

const statusDot: Record<Status, string> = {
  New: 'bg-surface-amber-6',
  Resolved: 'bg-surface-green-6',
  'Awaiting approval': 'bg-surface-blue-6',
  'Quotation sent': 'bg-surface-violet-6',
  Closed: 'bg-surface-gray-6',
}

const tickets = [
  {
    id: '#06070',
    subject: 'Update website content for new products',
    status: 'New' as Status,
    firstDue: '22h 30m',
  },
  {
    id: '#06069',
    subject: 'Prepare presentation for client pitch',
    status: 'Resolved' as Status,
    firstDue: 'Fulfilled',
  },
  {
    id: '#06065',
    subject: 'Analyze competitors’ marketing strategies',
    status: 'New' as Status,
    firstDue: '2h 30m',
  },
  {
    id: '#06063',
    subject: 'Create marketing materials for the campaign',
    status: 'New' as Status,
    firstDue: '0h 35m',
  },
  {
    id: '#06059',
    subject: 'Create marketing materials for the campaign',
    status: 'Resolved' as Status,
    firstDue: 'Fulfilled',
  },
  {
    id: '#06058',
    subject: 'Develop social media strategy for next quarter',
    status: 'Awaiting approval' as Status,
    firstDue: 'Failed',
  },
  {
    id: '#06056',
    subject: 'Develop social media strategy for next quarter',
    status: 'Awaiting approval' as Status,
    firstDue: 'Failed',
  },
  {
    id: '#06066',
    subject: 'Conduct user feedback sessions for product',
    status: 'Quotation sent' as Status,
    firstDue: 'Failed',
  },
  {
    id: '#06055',
    subject: 'Optimise website SEO for better visibility',
    status: 'Resolved' as Status,
    firstDue: 'Fulfilled',
  },
  {
    id: '#06054',
    subject: 'Update website content for new products',
    status: 'Closed' as Status,
    firstDue: 'Failed',
  },
]

// A due badge is amber while it runs, gray once met and red when missed.
function dueTheme(due: string) {
  if (due === 'Failed') return 'red'
  if (due === 'Fulfilled') return 'gray'
  return 'amber'
}

const selection = ref<string[]>([])
</script>

<template>
  <List
    v-model:selection="selection"
    class="w-full list-row-px-2"
    :columns="{
      base: ['5.5rem', 'minmax(0,1fr)', '6.5rem'],
      lg: ['5.5rem', 'minmax(0,1fr)', '11rem', '6.5rem'],
    }"
    :row-height="40"
    selectable
  >
    <ListHeader>
      <ListHeaderCell>ID</ListHeaderCell>
      <ListHeaderCell>Ticket</ListHeaderCell>
      <ListHeaderCell class="max-lg:hidden">Status</ListHeaderCell>
      <ListHeaderCell>First due</ListHeaderCell>
    </ListHeader>
    <ListRows :items="tickets" row-key="id" v-slot="{ item: ticket, value }">
      <ListRow :value="value">
        <ListCell>
          <span class="text-base-medium text-ink-gray-8">{{ ticket.id }}</span>
        </ListCell>
        <ListCell>
          <span class="truncate text-base-medium text-ink-gray-8">{{
            ticket.subject
          }}</span>
        </ListCell>
        <ListCell class="gap-2 max-lg:hidden">
          <span
            class="flex size-4 items-center justify-center"
            aria-hidden="true"
          >
            <span
              class="size-1.5 rounded-full"
              :class="statusDot[ticket.status]"
            />
          </span>
          <span class="truncate text-base text-ink-gray-6">{{
            ticket.status
          }}</span>
        </ListCell>
        <ListCell>
          <Badge :theme="dueTheme(ticket.firstDue)" variant="subtle" size="md">
            {{ ticket.firstDue }}
          </Badge>
        </ListCell>
      </ListRow>
    </ListRows>
  </List>
</template>
