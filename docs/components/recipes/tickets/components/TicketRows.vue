<script setup>
import { toRef } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { useSelectable } from '../../shell/phoneSelect'
import {
  List,
  ListCell,
  ListHeader,
  ListHeaderCell,
  ListRow,
  ListRows,
} from 'frappe-ui/list'
import { ago, list } from '../lib/tickets'
import TicketAssignee from './TicketAssignee.vue'
import TicketOpen from './TicketOpen.vue'
import TicketPriority from './TicketPriority.vue'
import TicketSla from './TicketSla.vue'
import TicketSlaCell from './TicketSlaCell.vue'
import TicketStatus from './TicketStatus.vue'

// The ticket table: one List, a 56px row of subject, response / resolution, status, priority,
// assignee and updated in fixed columns so they line up down the page. The
// header stays pinned while a long list scrolls. Below `md` the grid has one
// track and the cells that don't fit hide; the subject cell carries their
// content on a line of its own.
defineProps({ rows: { type: Array, required: true } })

const columns = {
  base: ['minmax(0,1fr)'],
  md: ['minmax(0,1fr)', '11rem', '6.5rem', '6.5rem', '5rem', '4rem'],
}
// The header names the columns, so it goes with them below `md`.
const wide = useMediaQuery('(min-width: 768px)')
// A phone shows the checkboxes only while selecting.
const { selectable, selecting } = useSelectable(toRef(list, 'selection'))
</script>

<template>
  <List
    v-model:selection="list.selection"
    :selectable="selectable"
    :data-selecting="selecting || undefined"
    :columns="columns"
    class="phone-select -mx-3 max-sm:-mx-1 list-gap-3 list-row-px-3"
  >
    <ListHeader v-if="wide" class="sticky top-0 z-10 bg-surface-base">
      <ListHeaderCell>Subject</ListHeaderCell>
      <ListHeaderCell>Response / Resolution</ListHeaderCell>
      <ListHeaderCell>Status</ListHeaderCell>
      <ListHeaderCell>Priority</ListHeaderCell>
      <ListHeaderCell>Assignee</ListHeaderCell>
      <ListHeaderCell class="justify-end">Updated</ListHeaderCell>
    </ListHeader>
    <ListRows :items="rows" row-key="id" v-slot="{ item: ticket, value }">
      <!-- Hover comes from `selectable`: frappe-ui only fills rows it knows are clickable. A copy without selection must use <ListRow @click> instead of the stretched button, or it loses its hover. -->
      <ListRow
        :value="value"
        :data-ticket="ticket.id"
        class="max-md:py-3 md:h-14"
        :class="
          list.keyboard &&
          list.active === value &&
          'bg-surface-gray-3 sm:hover:bg-surface-gray-3'
        "
      >
        <TicketOpen :ticket="ticket" />
        <ListCell>
          <div class="min-w-0 flex-1">
            <div
              class="truncate"
              :class="
                ticket.unread
                  ? 'text-base-semibold text-ink-gray-9'
                  : 'text-base text-ink-gray-7'
              "
            >
              {{ ticket.subject }}
            </div>
            <div class="mt-1 truncate text-sm text-ink-gray-5">
              #{{ ticket.id }} · {{ ticket.contact.name }} ·
              {{ ticket.contact.company }}
            </div>
            <div
              class="mt-2 flex items-center gap-3 text-sm text-ink-gray-7 md:hidden"
            >
              <TicketSla :ticket="ticket" />
              <TicketStatus :status="ticket.status" />
              <span class="ml-auto shrink-0 tabular-nums text-ink-gray-5">
                {{ ago(ticket.updatedMin) }}
              </span>
            </div>
          </div>
        </ListCell>
        <ListCell class="max-md:hidden">
          <TicketSlaCell :ticket="ticket" />
        </ListCell>
        <ListCell class="text-base text-ink-gray-7 max-md:hidden">
          <TicketStatus :status="ticket.status" />
        </ListCell>
        <ListCell class="text-base text-ink-gray-7 max-md:hidden">
          <TicketPriority :priority="ticket.priority" />
        </ListCell>
        <ListCell class="max-md:hidden">
          <TicketAssignee :name="ticket.assignee" />
        </ListCell>
        <ListCell class="justify-end max-md:hidden">
          <span class="text-sm tabular-nums text-ink-gray-5">{{
            ago(ticket.updatedMin)
          }}</span>
        </ListCell>
      </ListRow>
    </ListRows>
  </List>
</template>
