<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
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
import PhoneOptionSheet from '../../shell/PhoneOptionSheet.vue'
import SidebarFooter from '../../shell/SidebarFooter.vue'
import { providePhone } from '../../shell/phone'
import DealNewDialog from '../components/DealNewDialog.vue'
import DealPage from '../components/DealPage.vue'
import {
  activeFilters,
  board,
  clearFilters,
  dealById,
  deals,
  dueText,
  filterFields,
  filterIcon,
  filterKeys,
  filterValues,
  imageOf,
  list,
  logo,
  me,
  money,
  owners,
  sorts,
  statusDot,
} from '../lib/deals'

// The phone's pipeline in a tab bar: the board pans sideways one column at a time and a card
// pushes the deal's page, with Back in the header and no tab bar. Filter and Sort open sheets;
// the rest of the CRM (Organizations, Notes, Tasks), Settings and the account sit behind You.
defineProps({ id: { type: String, default: '' } })
providePhone()
const router = useRouter()
const view = ref('Board')
const open = (origin) => (list.origin = origin)
const deal = (id) => dealById(Number(id))

const newOpen = ref(false)
const filterOpen = ref(false)
const sortOpen = ref(false)
const youOpen = ref(false)
const filterOptions = computed(() => [
  ...filterKeys.map((field) => ({
    group: filterFields[field],
    options: filterValues[field].map((value) => ({
      label: value,
      icon: filterIcon[field],
      selected: list.filters[field] === value,
      onClick: () =>
        (list.filters[field] = list.filters[field] === value ? '' : value),
    })),
  })),
  ...(activeFilters.value.length
    ? [
        {
          group: 'Clear',
          hideLabel: true,
          options: [
            { label: 'Clear filters', icon: 'lucide-x', onClick: clearFilters },
          ],
        },
      ]
    : []),
])
const sortOptions = computed(() =>
  sorts.map((s) => ({
    label: s.label,
    selected: list.sort === s.value,
    onClick: () => (list.sort = s.value),
  })),
)

const user = { name: me, email: 'evan@brightloom.io', image: imageOf(me) }
const dealsSettings = {
  group: 'CRM',
  label: 'Deals',
  icon: 'lucide-handshake',
  title: 'Deals',
  rows: [
    {
      title: 'Default view',
      description: 'How the pipeline opens.',
      value: 'Board',
      options: [
        { label: 'Board', value: 'Board' },
        { label: 'List', value: 'List' },
      ],
    },
    {
      title: 'Close date reminders',
      description: 'Remind owners three days before a deal is due to close.',
      value: true,
    },
    {
      title: 'Show won deals',
      description: 'Keep won deals in the Won column and the list.',
      value: true,
    },
  ],
}
const more = [
  { label: 'Organizations', icon: 'lucide-building-2' },
  { label: 'Notes', icon: 'lucide-notebook-pen' },
  { label: 'Tasks', icon: 'lucide-list-todo' },
]
</script>

<template>
  <MobileShell>
    <template v-if="id">
      <div v-if="deal(id)" class="flex h-full flex-col">
        <DealPage :key="id" :deal="deal(id)" />
      </div>
      <template v-else>
        <PageHeaderMobile :title="`Deal ${id}`">
          <template #prefix>
            <Button
              variant="ghost"
              icon="lucide-chevron-left"
              label="Back to deals"
              @click="router.push('/')"
            />
          </template>
        </PageHeaderMobile>
        <div class="flex flex-col items-center gap-3 px-6 py-16 text-center">
          <div class="rounded-full bg-surface-gray-2 p-3 text-ink-gray-5">
            <span class="lucide-circle-slash size-6" aria-hidden="true" />
          </div>
          <p class="text-base-medium text-ink-gray-8">
            This deal isn't here anymore
          </p>
          <p class="text-p-sm text-ink-gray-5">
            It was deleted or never existed.
          </p>
        </div>
      </template>
    </template>

    <template v-else>
      <PageHeaderMobile title="Deals">
        <template #suffix>
          <Button
            variant="ghost"
            icon="lucide-square-pen"
            label="New deal"
            @click="newOpen = true"
          />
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
          <Button
            :variant="activeFilters.length ? 'subtle' : 'outline'"
            icon="lucide-list-filter"
            label="Filter"
            @click="filterOpen = true"
          />
          <Button
            icon="lucide-arrow-down-up"
            label="Sort"
            @click="sortOpen = true"
          />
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
              <Button
                variant="ghost"
                icon="lucide-plus"
                label="Add deal"
                @click="newOpen = true"
              />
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
                    <span
                      class="flex items-center gap-1 text-sm text-ink-gray-5"
                    >
                      <span
                        class="lucide-calendar size-3.5"
                        aria-hidden="true"
                      />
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
    </template>

    <DealNewDialog v-model:open="newOpen" />
    <PhoneOptionSheet
      v-model:open="filterOpen"
      title="Filter"
      :options="filterOptions"
    />
    <PhoneOptionSheet
      v-model:open="sortOpen"
      title="Sort"
      :options="sortOptions"
    />
    <SidebarFooter
      v-model:you-open="youOpen"
      phone
      :user="user"
      :app="dealsSettings"
      :shortcuts="false"
      :more="more"
    />

    <template v-if="!id" #nav>
      <MobileNav>
        <MobileNavItem
          label="Notifications"
          icon="lucide-inbox"
          :active="false"
        />
        <MobileNavItem label="Leads" icon="lucide-users" :active="false" />
        <MobileNavItem label="Deals" icon="lucide-handshake" active />
        <MobileNavItem label="Contacts" icon="lucide-contact" :active="false" />
        <MobileNavItem label="You" :active="youOpen" @click="youOpen = true">
          <template #default="{ active }">
            <Avatar
              :label="user.name"
              :image="user.image"
              size="md"
              :class="active ? 'ring-2 ring-outline-gray-4' : ''"
            />
          </template>
        </MobileNavItem>
      </MobileNav>
    </template>
  </MobileShell>
</template>
