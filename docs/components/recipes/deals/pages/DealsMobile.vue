<script setup>
import { ref } from 'vue'
import {
  Avatar,
  Badge,
  Button,
  MobileNav,
  MobileNavItem,
  MobileShell,
  PageHeaderMobile,
  TabButtons,
} from 'frappe-ui'
import { List, ListCell, ListRow, ListRows } from 'frappe-ui/list'
import {
  board,
  deals,
  dueText,
  list,
  logo,
  money,
  owners,
  statusDot,
} from '../lib/deals'

// The phone's pipeline: the board pans sideways one column at a time, and a card
// opens the deal's page. The deal page itself is the responsive one in
// DealsDesktop, so a card here leads straight to it.
const tab = ref('deals')
const view = ref('Board')
const open = (origin) => (list.origin = origin)
</script>

<template>
  <MobileShell>
    <PageHeaderMobile title="Deals">
      <template #suffix>
        <Button variant="ghost" icon="lucide-plus" label="New deal" />
      </template>
    </PageHeaderMobile>

    <div class="flex h-full flex-col">
      <div class="flex items-center gap-2 px-4 py-3">
        <TabButtons
          v-model="view"
          fluid
          class="flex-1"
          :options="[
            { label: 'Board', value: 'Board' },
            { label: 'List', value: 'List' },
          ]"
        />
        <Button icon="lucide-list-filter" label="Filter" />
        <Button icon="lucide-arrow-down-up" label="Sort" />
      </div>

      <!-- The board pans horizontally with column snapping; each column scrolls
           its own cards. -->
      <div
        v-if="view === 'Board'"
        class="flex min-h-0 flex-1 snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 pb-4"
      >
        <div
          v-for="column in board"
          :key="column.status"
          class="flex min-h-0 w-72 shrink-0 snap-start flex-col rounded-6 bg-surface-gray-1"
        >
          <div class="flex items-center justify-between pl-3 pr-1 pt-1">
            <div class="flex items-center gap-2">
              <span
                class="size-2 rounded-full"
                :class="statusDot[column.status]"
                aria-hidden="true"
              />
              <span class="text-sm-medium text-ink-gray-8">
                {{ column.status }}
              </span>
              <span class="text-sm text-ink-gray-5">
                {{ column.deals.length }}
              </span>
            </div>
            <Button variant="ghost" icon="lucide-plus" label="Add deal" />
          </div>

          <!-- The card list carries its own padding (instead of the column)
               so card shadows aren't clipped by the scroll container's edge. -->
          <div class="min-h-0 flex-1 overflow-y-auto">
            <div class="flex flex-col gap-2 p-2">
              <RouterLink
                v-for="deal in column.deals"
                :key="deal.id"
                :to="`/deals/${deal.id}`"
                class="block rounded-6 border bg-surface-base p-3 shadow-sm"
                @click="open('Board')"
              >
                <div class="flex items-center gap-2">
                  <Avatar
                    :label="deal.org"
                    :image="logo(deal.org)"
                    size="sm"
                    shape="square"
                  />
                  <span
                    class="min-w-0 flex-1 truncate text-base-medium text-ink-gray-9"
                  >
                    {{ deal.org }}
                  </span>
                </div>
                <div class="mt-2.5 flex items-center justify-between">
                  <span class="text-base-semibold text-ink-gray-8">
                    {{ money(deal.amount) }}
                  </span>
                  <Badge variant="outline" :label="deal.tag" />
                </div>
                <div class="mt-2.5 flex items-center justify-between">
                  <div class="flex items-center gap-1.5">
                    <Avatar
                      :label="owners[deal.owner].name"
                      :image="owners[deal.owner].image"
                      size="xs"
                    />
                    <span class="text-sm text-ink-gray-6">
                      {{ owners[deal.owner].name }}
                    </span>
                  </div>
                  <span class="flex items-center gap-1 text-sm text-ink-gray-5">
                    <span class="lucide-calendar size-3.5" aria-hidden="true" />
                    {{ dueText(deal) }}
                  </span>
                </div>
              </RouterLink>
            </div>
          </div>
        </div>
      </div>

      <!-- The list: one row a deal, the status and the amount under the name. -->
      <div v-else class="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <List>
          <ListRows :items="deals" row-key="id" v-slot="{ item: deal }">
            <ListRow
              :route="`/deals/${deal.id}`"
              class="h-15"
              @click="open('List')"
            >
              <ListCell>
                <Avatar
                  :label="deal.org"
                  :image="logo(deal.org)"
                  size="md"
                  shape="square"
                  class="shrink-0"
                />
                <div class="min-w-0 flex-1">
                  <div class="truncate text-base text-ink-gray-8">
                    {{ deal.org }}
                  </div>
                  <div
                    class="mt-1 flex items-center gap-2 text-sm text-ink-gray-5"
                  >
                    <span
                      class="size-2 shrink-0 rounded-full"
                      :class="statusDot[deal.status]"
                      aria-hidden="true"
                    />
                    <span class="truncate"
                      >{{ deal.status }} · {{ money(deal.amount) }}</span
                    >
                  </div>
                </div>
              </ListCell>
            </ListRow>
          </ListRows>
        </List>
      </div>
    </div>

    <template #nav>
      <MobileNav>
        <MobileNavItem
          label="Notifications"
          icon="lucide-inbox"
          :active="tab === 'notifications'"
          @click="tab = 'notifications'"
        />
        <MobileNavItem
          label="Leads"
          icon="lucide-users"
          :active="tab === 'leads'"
          @click="tab = 'leads'"
        />
        <MobileNavItem
          label="Deals"
          icon="lucide-handshake"
          :active="tab === 'deals'"
          @click="tab = 'deals'"
        />
        <MobileNavItem
          label="Contacts"
          icon="lucide-contact"
          :active="tab === 'contacts'"
          @click="tab = 'contacts'"
        />
      </MobileNav>
    </template>
  </MobileShell>
</template>
