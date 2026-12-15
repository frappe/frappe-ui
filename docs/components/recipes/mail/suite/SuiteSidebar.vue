<script setup lang="ts">
import { computed, h, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Avatar,
  ScrollArea,
  SidebarHeader,
  SidebarItem,
  SidebarLabel,
} from 'frappe-ui'
import SidebarFooter from '../../shell/SidebarFooter.vue'
import { ACCOUNTS, ME } from './format'
import { FOLDERS, draftCount, switchAccount, unreadIn } from './store'
import type { ViewKey } from './types'

// Mail's sidebar, set up like the other recipes: SidebarHeader with the
// workspace menu, a ScrollArea of SidebarItems with the count as `suffix`,
// section labels, and the collapse toggle at the foot. The phone's sheet
// passes `shell=false` to leave out the toggle.
const props = withDefaults(defineProps<{ shell?: boolean }>(), { shell: true })
const emit = defineEmits<{ (event: 'navigate'): void; (event: 'help'): void }>()

const route = useRoute()
const router = useRouter()

const main = computed(() => [
  {
    label: 'Inbox',
    icon: 'lucide-inbox',
    route: '/',
    count: unreadIn('inbox'),
  },
  { label: 'Starred', icon: 'lucide-star', route: '/starred', count: 0 },
  {
    label: 'Drafts',
    icon: 'lucide-file-pen-line',
    route: '/drafts',
    count: draftCount.value,
  },
  { label: 'Sent', icon: 'lucide-send', route: '/sent', count: 0 },
])

const more = [
  { label: 'Snoozed', icon: 'lucide-alarm-clock', route: '/snoozed' },
  { label: 'Archive', icon: 'lucide-archive', route: '/archive' },
  { label: 'Junk', icon: 'lucide-shield-alert', route: '/junk' },
  { label: 'Trash', icon: 'lucide-trash-2', route: '/trash' },
]

// "More" stays shut until the route is inside it, so the open folder is never
// hidden behind a fold.
const moreOpen = ref(more.some((m) => m.route === route.path))
watch(
  () => route.path,
  (path) => {
    if (more.some((m) => m.route === path)) moreOpen.value = true
  },
)

const isActive = (path: string) => route.path === path
const folderRoute = (name: string) => `/labels/${name.toLowerCase()}`
const folderCount = (name: string) => unreadIn(`folder:${name}` as ViewKey)
const suffix = (n: number) => (n ? String(n) : undefined)

const check = ({ selected }: { selected: boolean }) =>
  selected
    ? h('span', { class: 'lucide-check size-4 shrink-0 text-ink-gray-7' })
    : null

// The accounts, each with its avatar, name and email and a check on the current
// one. A switch is a different mailbox, so it lands on that account's inbox.
// Settings, Theme and Log out live in the sidebar's foot.
function pick(email: string) {
  if (email === ME.email) return
  switchAccount(email)
  router.push('/')
  emit('navigate')
}

// The sidebar's foot: notifications, settings and the account. The account is
// whichever mailbox is open.
const user = computed(() => ({ name: ME.name || ME.email, email: ME.email }))
const notifications = [
  {
    actor: 'Priya Nair',
    verb: 'mentioned you in',
    target: 'Launch checklist',
    time: '6m ago',
    icon: 'lucide-at-sign',
    unread: true,
  },
  {
    actor: 'Sam Rivera',
    verb: 'shared',
    target: 'Roadmap review notes',
    time: '1h ago',
    icon: 'lucide-share-2',
    unread: true,
  },
  {
    actor: 'Ana Costa',
    verb: 'accepted your invite to',
    target: 'Design sync, Thursday',
    time: '3h ago',
    icon: 'lucide-calendar-check',
  },
  {
    actor: 'Keiko Tanaka',
    verb: 'forwarded',
    target: 'Press kit draft',
    time: 'Yesterday',
    icon: 'lucide-forward',
  },
  {
    actor: 'Joel Sutter',
    verb: 'reacted to your reply in',
    target: 'Invoice 2041',
    time: 'Yesterday',
    icon: 'lucide-smile',
  },
]
const mailSettings = {
  group: 'Mail',
  label: 'Mailbox',
  icon: 'lucide-mail',
  title: 'Mailbox',
  rows: [
    {
      title: 'Undo send',
      description: 'How long a sent message can be taken back.',
      value: '10',
      options: [
        { label: '5 seconds', value: '5' },
        { label: '10 seconds', value: '10' },
        { label: '30 seconds', value: '30' },
      ],
    },
    {
      title: 'Group by conversation',
      description: 'Show replies together in one thread.',
      value: true,
    },
    {
      title: 'Desktop notifications',
      description: 'Tell me when new mail arrives.',
      value: false,
    },
  ],
}

const workspaceMenu = computed(() => [
  {
    group: 'Accounts',
    hideLabel: true,
    options: ACCOUNTS.map((a) => ({
      label: a.name,
      description: a.email,
      selected: a.email === ME.email,
      slots: {
        prefix: () => h(Avatar, { size: 'md', label: a.name }),
        suffix: check,
      },
      onClick: () => pick(a.email),
    })),
  },
])
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <SidebarHeader
      :title="ME.name || ''"
      :subtitle="ME.email"
      :menu-items="workspaceMenu"
    />

    <ScrollArea class="min-h-0 flex-1" viewport-class="px-2 pt-0.5 pb-10">
      <div class="space-y-0.5">
        <SidebarItem
          v-for="item in main"
          :key="item.label"
          :label="item.label"
          :icon="item.icon"
          :route="item.route"
          :suffix="suffix(item.count)"
          :active="isActive(item.route)"
          @click="emit('navigate')"
        />

        <SidebarItem
          :label="moreOpen ? 'Less' : 'More'"
          :icon="moreOpen ? 'lucide-chevron-up' : 'lucide-chevron-down'"
          @click="moreOpen = !moreOpen"
        />
        <template v-if="moreOpen">
          <SidebarItem
            v-for="item in more"
            :key="item.label"
            :label="item.label"
            :icon="item.icon"
            :route="item.route"
            :active="isActive(item.route)"
            @click="emit('navigate')"
          />
        </template>
      </div>

      <SidebarLabel class="mt-4">My folders</SidebarLabel>
      <div class="mt-0.5 space-y-0.5">
        <SidebarItem
          v-for="name in FOLDERS"
          :key="name"
          :label="name"
          icon="lucide-folder"
          :route="folderRoute(name)"
          :suffix="suffix(folderCount(name))"
          :active="isActive(folderRoute(name))"
          @click="emit('navigate')"
        />
      </div>
    </ScrollArea>

    <SidebarFooter
      v-if="props.shell"
      :user="user"
      :notifications="notifications"
      :app="mailSettings"
      :shortcuts="false"
      @shortcuts="emit('help')"
    />
  </div>
</template>
