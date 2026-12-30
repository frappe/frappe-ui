<script setup>
import { computed, h, ref, watch } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { useRoute, useRouter } from 'vue-router'
import {
  Avatar,
  Breadcrumbs,
  Button,
  DesktopShell,
  KeyboardShortcut,
  MobileNav,
  MobileNavItem,
  MobileShell,
  PageHeader,
  PageHeaderMobile,
  ScrollArea,
  Sidebar,
  SidebarHeader,
  SidebarItem,
  SidebarLabel,
  useKeyboardShortcut,
} from 'frappe-ui'
import { useRecipeState } from '../../shell/recipeState'
import PhoneOptionSheet from '../../shell/PhoneOptionSheet.vue'
import { providePhone } from '../../shell/phone'
import TicketListFrame from '../components/TicketListFrame.vue'
import TicketSearch from '../components/TicketSearch.vue'
import TicketHelpdesk from '../components/TicketHelpdesk.vue'
import SidebarEdgeToggle from '../../shell/SidebarEdgeToggle.vue'
import SidebarFooter from '../../shell/SidebarFooter.vue'
import {
  agents,
  clearFilters,
  list,
  loadDataset,
  seedList,
  session,
  teamViews,
  ticketById,
  viewCount,
  views,
} from '../lib/tickets'

// `/tickets/:id` renders this same page with the ticket in place of the list, so
// the sidebar stays put.
const props = defineProps({ id: { type: String, default: '' } })
const router = useRouter()
// Under `sm` the page is the phone's: a tab bar, a header per screen and sheets.
const phone = useMediaQuery('(max-width: 639px)')
providePhone(phone)
const ticket = computed(() => (props.id ? ticketById(Number(props.id)) : null))

// What the data looks like. Loading holds the skeleton still until it is
// switched; the others reshape the tickets the list and the ticket page read.
// "No results" is also one click away: any filter that matches nothing.
const state = useRecipeState('State', [
  'Default',
  'First use',
  'No results',
  'Loading',
  'Many items',
  'Long text',
  'Breaching',
])
const loading = computed(() => state.value === 'Loading')
watch(
  state,
  (s) => {
    // The list and the ticket page are one component, so only a change of state
    // reshapes the data, never a move between them.
    if (session.state === s) return
    session.state = s
    loadDataset(
      ['First use', 'Many items', 'Long text', 'Breaching'].includes(s)
        ? s
        : 'Default',
    )
    clearFilters()
    list.sort = 'due'
    list.view = s === 'Breaching' ? 'Breaching soon' : 'All open'
    if (s === 'No results') list.filters.status = 'Closed'
  },
  { immediate: true },
)

// A link such as `/#/?view=Unassigned&priority=Urgent` opens the list already
// filtered.
seedList(useRoute().query)

function openView(view) {
  list.view = view
  list.keyboard = false
  router.push('/')
}

// The workspace menu holds workspace actions. Settings, Theme and Log out live
// in the sidebar's foot.
const workspaceMenu = [{ label: 'Invite agents', icon: 'lucide-user-plus' }]

// The sidebar's foot: notifications, settings and the account.
const me = computed(() => {
  const name = agents[0]?.name ?? 'Agent'
  return { name, email: `${name.split(' ')[0].toLowerCase()}@fernwood.example` }
})
const notifications = [
  {
    actor: 'Hannah Brooks',
    verb: 'replied on',
    target: 'Refund still not received',
    time: '4m ago',
    icon: 'lucide-message-square',
    unread: true,
  },
  {
    actor: 'Ravi Menon',
    verb: 'assigned you',
    target: 'Login loop after password reset',
    time: '32m ago',
    icon: 'lucide-user-plus',
    unread: true,
  },
  {
    actor: 'Joel Sutter',
    verb: 'mentioned you in',
    target: 'Webhook retries failing',
    time: '2h ago',
    icon: 'lucide-at-sign',
  },
  {
    actor: 'Keiko Tanaka',
    verb: 'merged',
    target: 'Export to CSV is broken',
    time: 'Yesterday',
    icon: 'lucide-git-merge',
  },
  {
    actor: 'Lena Park',
    verb: 'raised the priority to Urgent on',
    target: 'Checkout page times out',
    time: 'Yesterday',
    icon: 'lucide-flag',
  },
]
const helpdeskSettings = {
  group: 'Helpdesk',
  label: 'Tickets',
  icon: 'lucide-ticket',
  title: 'Tickets',
  rows: [
    {
      title: 'Default view',
      description: 'The view the list opens on.',
      value: 'All open',
      options: [
        { label: 'All open', value: 'All open' },
        { label: 'Breaching soon', value: 'Breaching soon' },
      ],
    },
    {
      title: 'Auto-assign new tickets',
      description: 'Share new tickets across the agents who are online.',
      value: true,
    },
    {
      title: 'SLA warnings',
      description: 'Flag tickets that are close to breaching.',
      value: true,
    },
  ],
}

// The phone's sheets: the views and teams the sidebar lists, the bell and the account.
const viewsOpen = ref(false)
const youOpen = ref(false)
const notificationsOpen = ref(false)
const count = (label) => () =>
  h('span', { class: 'text-sm text-ink-gray-5' }, String(viewCount(label)))
const viewOptions = computed(() => [
  ...[
    { group: 'Views', items: views },
    { group: 'Teams', items: teamViews },
  ].map(({ group, items }) => ({
    group,
    options: items.map((v) => ({
      label: v.label,
      icon: v.icon,
      selected: list.view === v.label,
      slots: { suffix: count(v.label) },
      onClick: () => openView(v.label),
    })),
  })),
])

// Search opens from the sidebar item or with Cmd/Ctrl+K, even while typing.
const searchOpen = ref(false)
useKeyboardShortcut({
  combo: 'Mod+K',
  description: 'Search',
  allowInInput: true,
  allowInDialog: true,
  handler: () => (searchOpen.value = !searchOpen.value),
})
</script>

<template>
  <div class="h-screen w-full bg-surface-base text-ink-gray-9">
    <MobileShell v-if="phone">
      <TicketListFrame
        v-if="!id"
        :loading="loading"
        @views="viewsOpen = true"
      />

      <div v-else-if="ticket" class="flex h-full flex-col">
        <TicketHelpdesk :key="ticket.id" :ticket="ticket" />
      </div>

      <template v-else>
        <PageHeaderMobile :title="`#${id}`">
          <template #prefix>
            <Button
              variant="ghost"
              icon="lucide-chevron-left"
              label="Back to tickets"
              @click="router.push('/')"
            />
          </template>
        </PageHeaderMobile>
        <div class="flex flex-col items-center gap-3 px-6 py-16 text-center">
          <div class="rounded-full bg-surface-gray-2 p-3 text-ink-gray-5">
            <span class="lucide-ticket-x size-6" aria-hidden="true" />
          </div>
          <p class="text-base-medium text-ink-gray-8">
            This ticket isn't here anymore
          </p>
          <p class="text-p-sm text-ink-gray-5">
            It was merged, deleted or never existed.
          </p>
        </div>
      </template>

      <PhoneOptionSheet
        v-model:open="viewsOpen"
        title="Views"
        :options="viewOptions"
      />
      <SidebarFooter
        v-model:you-open="youOpen"
        v-model:notifications-open="notificationsOpen"
        phone
        :user="me"
        :notifications="notifications"
        :app="helpdeskSettings"
      />

      <template v-if="!id" #nav>
        <MobileNav>
          <MobileNavItem label="Tickets" icon="lucide-ticket" active />
          <MobileNavItem
            label="Search"
            icon="lucide-search"
            @click="searchOpen = true"
          />
          <MobileNavItem
            label="Notifications"
            icon="lucide-bell"
            :active="notificationsOpen"
            @click="notificationsOpen = true"
          />
          <MobileNavItem label="You" :active="youOpen" @click="youOpen = true">
            <template #default="{ active }">
              <Avatar
                :label="me.name"
                size="md"
                :class="active ? 'ring-2 ring-outline-gray-4' : ''"
              />
            </template>
          </MobileNavItem>
        </MobileNav>
      </template>
    </MobileShell>

    <!-- The list scrolls inside the shell; the ticket owns its own scroll
         regions, so it gets the fixed-height pane. -->
    <DesktopShell v-else :scroll="!id">
      <template #sidebar>
        <Sidebar width="14rem" class="relative border-r">
          <SidebarHeader
            title="Fernwood Support"
            subtitle="Tickets"
            :menu-items="workspaceMenu"
          />

          <ScrollArea class="min-h-0 flex-1" viewport-class="px-2 pt-0.5 pb-10">
            <div class="space-y-0.5">
              <SidebarItem
                label="Search"
                icon="lucide-search"
                @click="searchOpen = true"
              >
                <template #suffix>
                  <KeyboardShortcut combo="Mod+K" class="mr-1" />
                </template>
              </SidebarItem>
            </div>

            <div class="mt-4 flex h-7 items-center">
              <SidebarLabel>Views</SidebarLabel>
            </div>
            <div class="mt-0.5 space-y-0.5">
              <SidebarItem
                v-for="view in views"
                :key="view.label"
                :label="view.label"
                :icon="view.icon"
                :suffix="String(viewCount(view.label))"
                :active="list.view === view.label"
                @click="openView(view.label)"
              />
            </div>

            <div class="mt-4 flex h-7 items-center">
              <SidebarLabel>Teams</SidebarLabel>
            </div>
            <div class="mt-0.5 space-y-0.5">
              <SidebarItem
                v-for="team in teamViews"
                :key="team.label"
                :label="team.label"
                :icon="team.icon"
                :suffix="String(viewCount(team.label))"
                :active="list.view === team.label"
                @click="openView(team.label)"
              />
            </div>
          </ScrollArea>

          <SidebarFooter
            :user="me"
            :notifications="notifications"
            :app="helpdeskSettings"
          />

          <SidebarEdgeToggle />
        </Sidebar>
      </template>

      <TicketListFrame v-if="!id" :loading="loading" />

      <TicketHelpdesk v-else-if="ticket" :key="ticket.id" :ticket="ticket" />

      <template v-else>
        <PageHeader>
          <Breadcrumbs
            :items="[{ label: 'Tickets', route: '/' }, { label: `#${id}` }]"
          />
        </PageHeader>
        <div class="flex flex-col items-center gap-3 py-16 text-center">
          <div class="rounded-full bg-surface-gray-2 p-3 text-ink-gray-5">
            <span class="lucide-ticket-x size-6" aria-hidden="true" />
          </div>
          <p class="text-base-medium text-ink-gray-8">
            This ticket isn't here anymore
          </p>
          <p class="text-p-sm text-ink-gray-5">
            It was merged, deleted or never existed.
          </p>
          <Button
            class="mt-2"
            label="Back to tickets"
            @click="router.push('/')"
          />
        </div>
      </template>
    </DesktopShell>
    <TicketSearch v-model:open="searchOpen" @view="openView" />
  </div>
</template>
