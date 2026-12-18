<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Breadcrumbs,
  Button,
  DesktopShell,
  PageHeader,
  ScrollArea,
  Sidebar,
  SidebarHeader,
  SidebarItem,
  SidebarLabel,
} from 'frappe-ui'
import { useRecipeState } from '../../shell/recipeState'
import DealPage from '../components/DealPage.vue'
import DealsListPage from '../components/DealsListPage.vue'
import SidebarEdgeToggle from '../../shell/SidebarEdgeToggle.vue'
import SidebarFooter from '../../shell/SidebarFooter.vue'
import {
  clearFilters,
  dealById,
  imageOf,
  list,
  loadDataset,
  me,
  session,
} from '../lib/deals'

// `/deals/:id` renders this same page with the deal in place of the pipeline, so
// the sidebar stays put.
const props = defineProps({ id: { type: String, default: '' } })
const router = useRouter()
const deal = computed(() => (props.id ? dealById(Number(props.id)) : null))

const nav = [
  { label: 'Notifications', icon: 'lucide-inbox', count: 4 },
  { label: 'Leads', icon: 'lucide-users' },
  { label: 'Deals', icon: 'lucide-handshake' },
  { label: 'Contacts', icon: 'lucide-contact' },
  { label: 'Organizations', icon: 'lucide-building-2' },
  { label: 'Notes', icon: 'lucide-notebook-pen' },
  { label: 'Tasks', icon: 'lucide-list-todo' },
]

// What the data looks like. The states reshape the deals the board, the list
// and the deal page all read. "No results" is also one click away: any search
// or filter that matches nothing.
const state = useRecipeState('State', [
  'Default',
  'First use',
  'No results',
  'Many items',
  'Long text',
])
watch(
  state,
  (s) => {
    // The pipeline and the deal page are one component, so only a change of
    // state reshapes the data, never a move between them.
    if (session.state === s) return
    session.state = s
    loadDataset(
      ['First use', 'Many items', 'Long text'].includes(s) ? s : 'Default',
    )
    clearFilters()
    list.sort = 'modified'
    if (s === 'Many items') list.view = 'List'
    if (s === 'No results') {
      list.view = 'List'
      list.search = 'Zephyr Holdings'
    }
  },
  { immediate: true },
)

// A link such as `/#/?view=List` opens the pipeline already on that view.
const route = useRoute()
watch(
  () => route.query.view,
  (view) => {
    if (view === 'Board' || view === 'List') list.view = view
  },
  { immediate: true },
)

// The sidebar's foot. Deals already has Notifications above, so the foot is the
// gear and the account only.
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

// The workspace menu is for switching workspace. Theme and Log out live in the
// account menu and Preferences at the sidebar's foot.
const workspaceMenu = [
  { label: 'Switch team', icon: 'lucide-arrow-left-right' },
]
</script>

<template>
  <div class="h-screen w-full bg-surface-base text-ink-gray-9">
    <!-- The list scrolls inside the shell; the board and the deal own their
         scroll regions, so they get the fixed-height pane. -->
    <DesktopShell :scroll="!id && list.view === 'List'">
      <template #sidebar>
        <Sidebar width="14rem" class="relative border-r">
          <SidebarHeader
            title="Deals"
            subtitle="brightloom.frappe.cloud"
            logo="https://api.dicebear.com/10.x/disco/svg?seed=Brightloom"
            :menu-items="workspaceMenu"
          />

          <ScrollArea class="min-h-0 flex-1" viewport-class="px-2 pt-0.5 pb-10">
            <div class="space-y-0.5">
              <SidebarItem
                v-for="item in nav"
                :key="item.label"
                :label="item.label"
                :icon="item.icon"
                :suffix="item.count ? String(item.count) : undefined"
                :active="item.label === 'Deals'"
                @click="item.label === 'Deals' && router.push('/')"
              />
            </div>

            <div class="mt-4 flex h-7 items-center">
              <SidebarLabel>Pinned views</SidebarLabel>
            </div>
            <div class="mt-0.5 space-y-0.5">
              <SidebarItem label="My open deals" icon="lucide-star" />
              <SidebarItem label="Closing this month" icon="lucide-star" />
            </div>
          </ScrollArea>

          <SidebarFooter :user="user" :app="dealsSettings" />

          <SidebarEdgeToggle />
        </Sidebar>
      </template>

      <DealsListPage v-if="!id" />

      <DealPage v-else-if="deal" :key="deal.id" :deal="deal" />

      <template v-else>
        <PageHeader>
          <Breadcrumbs
            :items="[{ label: 'Deals', route: '/' }, { label: `Deal ${id}` }]"
          />
        </PageHeader>
        <div class="flex flex-col items-center gap-3 py-16 text-center">
          <div class="rounded-full bg-surface-gray-2 p-3 text-ink-gray-5">
            <span class="lucide-circle-slash size-6" aria-hidden="true" />
          </div>
          <p class="text-base-medium text-ink-gray-8">
            This deal isn't here anymore
          </p>
          <p class="text-p-sm text-ink-gray-5">
            It was deleted or never existed.
          </p>
          <Button
            class="mt-2"
            label="Back to deals"
            @click="router.push('/')"
          />
        </div>
      </template>
    </DesktopShell>
  </div>
</template>
