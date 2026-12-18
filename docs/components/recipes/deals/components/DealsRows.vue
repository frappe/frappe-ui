<script setup>
import { toRef } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import {
  List,
  ListCell,
  ListHeader,
  ListHeaderCell,
  ListRow,
  ListRows,
} from 'frappe-ui/list'
import { Avatar } from 'frappe-ui'
import {
  ago,
  list,
  logo,
  money,
  owners,
  primaryOf,
  statusDot,
} from '../lib/deals'
import { useSelectable } from '../../shell/phoneSelect'
import DealOpen from './DealOpen.vue'

// The deal table: one List, a 48px row of organization, amount, status, contact,
// owner and last modified in fixed columns so they line up down the page. The
// header stays pinned while a long list scrolls. A row that holds a checkbox
// cannot also be a link, so the row stays static and one button stretches over
// it; the checkbox is drawn after it, so it sits on top and is the only way to
// select. Below `md` the grid has one track and the organization cell carries
// the rest on a line of its own.
defineProps({ rows: { type: Array, required: true } })
// A phone shows the checkboxes only while selecting.
const { selectable, selecting } = useSelectable(toRef(list, 'selection'))

// The logo is its own column, like frappe-ui's feed layout, so
// `divider="inset"` starts the lines at the name, not under the logo. The track
// is the logo's 1.5rem, not `auto`, so the track keeps its width when only the
// header's spanning "Organization" cell sits over it.
const columns = {
  base: ['1.5rem', 'minmax(0,1fr)'],
  md: ['1.5rem', 'minmax(0,1fr)', '7rem', '10rem', '11rem', '4rem', '6rem'],
}
// The header names the columns, so it goes with them below `md`.
const wide = useMediaQuery('(min-width: 768px)')
</script>

<template>
  <List
    v-model:selection="list.selection"
    :selectable="selectable"
    :data-selecting="selecting || undefined"
    :columns="columns"
    divider="inset"
    class="phone-select -mx-3 max-sm:-mx-1 list-gap-3 list-row-px-3"
  >
    <ListHeader v-if="wide" class="sticky top-0 z-10 bg-surface-base">
      <!-- Spans the logo and name tracks, so the label starts at the far left. -->
      <ListHeaderCell class="col-span-2">Organization</ListHeaderCell>
      <ListHeaderCell>Amount</ListHeaderCell>
      <ListHeaderCell>Status</ListHeaderCell>
      <ListHeaderCell>Contact</ListHeaderCell>
      <ListHeaderCell>Owner</ListHeaderCell>
      <ListHeaderCell class="justify-end">Last modified</ListHeaderCell>
    </ListHeader>
    <ListRows :items="rows" row-key="id" v-slot="{ item: deal, value }">
      <!-- Hover comes from `selectable`: frappe-ui only fills rows it knows are clickable. A copy without selection must use <ListRow @click> instead of the stretched button, or it loses its hover. -->
      <ListRow :value="value" class="max-md:py-3 md:h-12">
        <DealOpen :deal="deal" />
        <ListCell>
          <Avatar
            :label="deal.org"
            :image="logo(deal.org)"
            size="md"
            shape="square"
            class="shrink-0"
          />
        </ListCell>
        <ListCell>
          <div class="min-w-0 flex-1">
            <div class="truncate text-base text-ink-gray-8">{{ deal.org }}</div>
            <div
              class="mt-1 flex items-center gap-2 text-sm text-ink-gray-5 md:hidden"
            >
              <span
                class="size-2 shrink-0 rounded-full"
                :class="statusDot[deal.status]"
                aria-hidden="true"
              />
              <span class="truncate"
                >{{ deal.status }} · {{ money(deal.amount) }}</span
              >
              <span class="ml-auto shrink-0 tabular-nums">{{
                ago(deal.modifiedMin)
              }}</span>
            </div>
          </div>
        </ListCell>
        <ListCell class="text-base tabular-nums text-ink-gray-7 max-md:hidden">
          {{ money(deal.amount) }}
        </ListCell>
        <ListCell class="gap-2 text-base text-ink-gray-7 max-md:hidden">
          <span
            class="size-2 shrink-0 rounded-full"
            :class="statusDot[deal.status]"
            aria-hidden="true"
          />
          <span class="truncate">{{ deal.status }}</span>
        </ListCell>
        <ListCell class="text-base text-ink-gray-7 max-md:hidden">
          <span class="truncate">{{
            primaryOf(deal)?.name ?? 'No contact'
          }}</span>
        </ListCell>
        <ListCell class="max-md:hidden">
          <Avatar
            :label="owners[deal.owner].name"
            :image="owners[deal.owner].image"
            size="md"
          />
        </ListCell>
        <ListCell class="justify-end max-md:hidden">
          <span class="text-sm tabular-nums text-ink-gray-5">{{
            ago(deal.modifiedMin)
          }}</span>
        </ListCell>
      </ListRow>
    </ListRows>
  </List>
</template>
