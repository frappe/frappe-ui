<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import {
  BottomSheet,
  DesktopShell,
  MobileNav,
  MobileNavItem,
  MobileShell,
  Sidebar,
  SidebarHeader,
  SidebarItem,
  ScrollArea,
  Avatar,
  Dropdown,
  KeyboardShortcut,
  KeyboardShortcutsDialog,
} from 'frappe-ui'
import SearchPalette from './files/components/SearchPalette.vue'
import { openSearch } from './files/lib/search'
import AreaNav from './files/components/AreaNav.vue'
import StorageMeter from './files/components/StorageMeter.vue'
import SidebarEdgeToggle from './shell/SidebarEdgeToggle.vue'
import SidebarFooter from './shell/SidebarFooter.vue'
import UploadTracker from './files/components/UploadTracker.vue'
import UploadCollisionDialog from './files/components/UploadCollisionDialog.vue'
import { useThemeMenu } from './files/lib/theme'
import { ME } from './files/data'
import { panelOpen, shortcutsOpen } from './files/state'
import routes from './files/router'
import { useRecipeRoutes } from './shell/recipeRoutes'

useRecipeRoutes(routes)
const route = useRoute()
const wide = useMediaQuery('(min-width: 768px)')
// The sidebar's edge line collapses it; the storage meter has no icon form, so
// it goes while collapsed.
const collapsed = ref(null)
const themeMenu = useThemeMenu()
const accountOptions = computed(() => [
  {
    group: 'Account',
    hideLabel: true,
    options: [{ label: ME.full_name, icon: 'lucide-user', disabled: true }],
  },
  { group: 'Appearance', hideLabel: true, options: [themeMenu.value] },
])
// The sidebar's foot: notifications, settings and the account.
const user = {
  name: ME.full_name,
  email: `${ME.full_name.split(' ')[0].toLowerCase()}@files.example.com`,
}
const notifications = [
  {
    actor: 'Priya Nair',
    verb: 'shared',
    target: 'Q4 budget.xlsx',
    time: '5m ago',
    icon: 'lucide-share-2',
    unread: true,
  },
  {
    actor: 'Sam Rivera',
    verb: 'mentioned you in a comment on',
    target: 'Brand guidelines',
    time: '40m ago',
    icon: 'lucide-message-square',
    unread: true,
  },
  {
    actor: 'Ana Costa',
    verb: 'edited',
    target: 'Onboarding handbook',
    time: '2h ago',
    icon: 'lucide-pencil',
  },
  {
    actor: 'Joel Sutter',
    verb: 'requested access to',
    target: 'Harbor floor plan',
    time: 'Yesterday',
    icon: 'lucide-key-round',
  },
  {
    actor: 'Keiko Tanaka',
    verb: 'uploaded 12 files to',
    target: 'Site photos',
    time: 'Yesterday',
    icon: 'lucide-upload',
  },
]
const filesSettings = {
  group: 'Workspace',
  label: 'Files',
  icon: 'lucide-folder',
  title: 'Files',
  rows: [
    {
      title: 'Default view',
      description: 'How folders open.',
      value: 'List',
      options: [
        { label: 'List', value: 'List' },
        { label: 'Grid', value: 'Grid' },
      ],
    },
    {
      title: 'Empty trash after',
      description: 'Trashed files are deleted for good after this long.',
      value: '30',
      options: [
        { label: '30 days', value: '30' },
        { label: '60 days', value: '60' },
        { label: '90 days', value: '90' },
      ],
    },
    {
      title: 'Show file extensions',
      description: 'Keep .pdf, .xlsx and the rest in file names.',
      value: true,
    },
  ],
}
const showShortcuts = () => (shortcutsOpen.value = true)
watch(
  () => route.fullPath,
  () => (panelOpen.value = false),
)
watch(wide, (isWide) => isWide && (panelOpen.value = false))
// A document or file preview owns the whole screen, as in Suite.
const filesArea = computed(() =>
  ['personal', 'shared', 'recent', 'starred', 'trash', 'folder'].includes(
    String(route.name),
  ),
)
</script>

<template>
  <div class="h-screen w-full bg-surface-base text-ink-gray-9">
    <DesktopShell v-if="wide" :scroll="false">
      <template v-if="filesArea" #sidebar>
        <Sidebar
          v-model:collapsed="collapsed"
          width="14rem"
          class="relative border-r"
        >
          <SidebarHeader title="Files" subtitle="files.example.com" />

          <ScrollArea class="min-h-0 flex-1" viewport-class="px-2 pt-0.5 pb-10">
            <div class="space-y-0.5">
              <SidebarItem
                label="Search"
                icon="lucide-search"
                @click="openSearch()"
              >
                <template #suffix>
                  <KeyboardShortcut combo="Mod+K" class="mr-1" />
                </template>
              </SidebarItem>
            </div>
            <div class="mt-4"><AreaNav /></div>
          </ScrollArea>

          <div v-if="!collapsed" class="mt-auto px-2 pb-2">
            <StorageMeter />
          </div>

          <SidebarFooter
            :user="user"
            :notifications="notifications"
            :app="filesSettings"
            :shortcuts="false"
            @shortcuts="showShortcuts"
          />

          <SidebarEdgeToggle />
        </Sidebar>
      </template>
      <RouterView />
    </DesktopShell>

    <MobileShell v-else>
      <RouterView />
      <template #nav>
        <MobileNav>
          <MobileNavItem
            label="Files"
            :active="true"
            @click="filesArea ? (panelOpen = true) : $router.push('/')"
          >
            <span
              class="lucide-folder size-6 text-ink-gray-8"
              aria-hidden="true"
            />
          </MobileNavItem>
          <Dropdown :options="accountOptions" side="top" align="end">
            <MobileNavItem label="Account">
              <Avatar :label="ME.full_name" size="md" />
            </MobileNavItem>
          </Dropdown>
        </MobileNav>
      </template>
    </MobileShell>

    <BottomSheet v-if="!wide" v-model:open="panelOpen" title="Files">
      <div class="px-3 pb-8">
        <AreaNav />
        <div class="mt-4"><StorageMeter /></div>
      </div>
    </BottomSheet>

    <SearchPalette />
    <UploadTracker />
    <UploadCollisionDialog />
    <KeyboardShortcutsDialog v-model:open="shortcutsOpen" />
  </div>
</template>
