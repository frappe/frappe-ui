<script setup>
import { computed } from 'vue'
import { Avatar, ScrollArea } from 'frappe-ui'
import { List, ListCell, ListRow } from 'frappe-ui/list'
import { useOpenTicket } from '../lib/openTicket'
import { otherTickets, statusDot } from '../lib/tickets'
import TicketField from './TicketField.vue'
import TicketPanelSection from './TicketPanelSection.vue'
import TicketSlaRows from './TicketSlaRows.vue'

// The helpdesk layout's side panel: flat, full height, no cards. The contact and
// the SLA sit at the top; the sections below are separated by dividers and fold.
// It scrolls on its own.
const props = defineProps({ ticket: { type: Object, required: true } })
const open = useOpenTicket('list')
const others = computed(() => otherTickets(props.ticket))

const fields = [
  { field: 'priority', label: 'Priority' },
  { field: 'team', label: 'Team' },
  { field: 'type', label: 'Type' },
  { field: 'assignee', label: 'Assignee' },
  { field: 'tags', label: 'Tags' },
]
</script>

<template>
  <ScrollArea class="h-full">
    <div class="px-5 py-3">
      <div class="flex items-center gap-3">
        <Avatar :label="ticket.contact.name" size="3xl" class="shrink-0" />
        <div class="min-w-0">
          <div class="truncate text-base-medium text-ink-gray-8">
            {{ ticket.contact.name }}
          </div>
          <div class="truncate text-p-sm text-ink-gray-5">
            {{ ticket.contact.email }}
          </div>
          <div class="truncate text-p-sm text-ink-gray-5">
            {{ ticket.contact.company }} · via {{ ticket.via }}
          </div>
        </div>
      </div>
      <div class="mt-3">
        <TicketSlaRows :ticket="ticket" />
      </div>
    </div>

    <TicketPanelSection title="Properties">
      <dl
        class="-mx-2 grid grid-cols-[6.5rem_minmax(0,1fr)] items-start gap-y-1 max-sm:gap-y-0"
      >
        <template v-for="row in fields" :key="row.field">
          <dt
            class="flex h-7 items-center pl-2 text-base text-ink-gray-5 max-sm:h-10"
          >
            {{ row.label }}
          </dt>
          <dd class="min-w-0">
            <TicketField :ticket="ticket" :field="row.field" />
          </dd>
        </template>
      </dl>
    </TicketPanelSection>

    <TicketPanelSection
      v-if="others.length"
      :title="`Other tickets from ${ticket.contact.name.split(' ')[0]}`"
      :count="others.length"
    >
      <List
        divider="none"
        :columns="['0.5rem', 'minmax(0,1fr)', '3.5rem']"
        class="-mx-3"
      >
        <ListRow
          v-for="other in others"
          :key="other.id"
          class="h-9 max-sm:h-10"
          @click="open(other)"
        >
          <ListCell>
            <span
              class="size-2 rounded-full"
              :class="statusDot[other.status]"
              role="img"
              :aria-label="other.status"
            />
          </ListCell>
          <ListCell>
            <span class="truncate text-base text-ink-gray-8">{{
              other.subject
            }}</span>
          </ListCell>
          <ListCell class="justify-end">
            <span class="text-sm tabular-nums text-ink-gray-5"
              >#{{ other.id }}</span
            >
          </ListCell>
        </ListRow>
      </List>
    </TicketPanelSection>
  </ScrollArea>
</template>
