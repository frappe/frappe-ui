<script setup>
import { computed, h, inject, reactive, ref } from 'vue'
import {
  Avatar,
  Button,
  Dropdown,
  KeyboardShortcut,
  KeyboardShortcutsDialog,
  Popover,
  ScrollArea,
  Select,
  SettingsBody,
  SettingsContent,
  SettingsDialog,
  SettingsHeader,
  SettingsNavGroup,
  SettingsNavItem,
  SettingsPanel,
  SettingsRow,
  SettingsSidebar,
  SidebarItem,
  Switch,
  TextInput,
  sidebarCollapsedKey,
  toast,
  useColorScheme,
  useKeyboardShortcut,
} from 'frappe-ui'
import { List, ListCell, ListRow, ListRows } from 'frappe-ui/list'
import { useRecipeState } from './recipeState'
import { settingsOpen } from './settings'

// The three items every app's sidebar ends with, as in Suite's rail: the bell,
// the gear and the account. Expanded they are sidebar rows with a label; collapsed
// they stack as icons. An app that already has notifications passes none, and
// gets only the gear and the account.
const props = defineProps({
  // { name, email, image }
  user: { type: Object, required: true },
  // [{ actor, image, verb, target, time, icon, unread }]; omit for no bell.
  notifications: { type: Array, default: null },
  // The app's own settings tab: { label, icon, title, rows }.
  app: { type: Object, required: true },
  // False when the page already owns a keyboard shortcuts dialog and listens
  // for `shortcuts` instead.
  shortcuts: { type: Boolean, default: true },
})
const emit = defineEmits(['shortcuts'])

const collapsed = inject(
  sidebarCollapsedKey,
  computed(() => false),
)

// ---- Notifications ---------------------------------------------------------
const feed = reactive(
  (props.notifications ?? []).map((n, i) => ({ ...n, id: i, read: !n.unread })),
)
const nstate = props.notifications
  ? useRecipeState('Notifications', ['Default', 'First use'])
  : ref('Default')
const shown = computed(() => (nstate.value === 'First use' ? [] : feed))
const unread = computed(() => shown.value.filter((n) => !n.read).length)
const bellOpen = ref(false)
const markAllRead = () => feed.forEach((n) => (n.read = true))
function openNotification(n) {
  n.read = true
  bellOpen.value = false
}

// ---- Account ---------------------------------------------------------------
const shortcutsOpen = ref(false)
function showShortcuts() {
  if (props.shortcuts) shortcutsOpen.value = true
  else emit('shortcuts')
}
if (props.shortcuts)
  useKeyboardShortcut({
    combo: '?',
    description: 'Keyboard shortcuts',
    handler: () => (shortcutsOpen.value = true),
  })

const accountOptions = computed(() => [
  {
    group: 'Account',
    hideLabel: true,
    options: [
      {
        label: props.user.name,
        description: props.user.email,
        disabled: true,
        slots: {
          prefix: () =>
            h(Avatar, {
              size: 'md',
              label: props.user.name,
              image: props.user.image,
            }),
        },
      },
    ],
  },
  {
    group: 'Help',
    hideLabel: true,
    options: [
      {
        label: 'Keyboard shortcuts',
        icon: 'lucide-keyboard',
        onClick: showShortcuts,
        slots: {
          suffix: () =>
            h(KeyboardShortcut, { combo: '?', class: 'leading-none' }),
        },
      },
    ],
  },
  {
    group: 'Session',
    hideLabel: true,
    options: [
      {
        label: 'Log out',
        icon: 'lucide-log-out',
        onClick: () => toast.info('Logging out is off in this demo'),
      },
    ],
  },
])

// ---- Settings --------------------------------------------------------------
const tab = ref('profile')
const { colorScheme, setColorScheme } = useColorScheme()
const name = ref(props.user.name)
const timeZone = ref('Asia/Kolkata')
const zones = [
  'Asia/Kolkata',
  'Europe/London',
  'America/New_York',
  'America/Los_Angeles',
].map((z) => ({ label: z.replace('_', ' ').replace('/', ' / '), value: z }))
const themeOptions = [
  { label: 'System', value: 'system' },
  { label: 'Light', value: 'light' },
  { label: 'Dark', value: 'dark' },
]
const appRows = reactive(props.app.rows.map((r) => ({ ...r })))
</script>

<template>
  <!-- Phone navigation stays as it is: the stack shows from `sm` up. -->
  <div class="hidden shrink-0 space-y-0.5 px-2 pb-2 pt-1 sm:block">
    <Popover
      v-if="notifications"
      v-model:open="bellOpen"
      side="right"
      align="end"
      :offset="8"
    >
      <template #trigger>
        <SidebarItem
          label="Notifications"
          :aria-label="
            unread ? `Notifications, ${unread} unread` : 'Notifications'
          "
          :class="bellOpen && 'bg-surface-gray-2'"
        >
          <template #prefix>
            <span class="relative grid place-items-center">
              <span
                class="lucide-bell size-4 text-ink-gray-6"
                aria-hidden="true"
              />
              <span
                v-if="collapsed && unread"
                class="absolute -right-0.5 -top-0.5 size-2 rounded-full bg-surface-amber-7 ring-2 ring-surface-sidebar"
                aria-hidden="true"
              />
            </span>
          </template>
          <template #suffix>
            <span v-if="unread" class="me-2 text-sm text-ink-gray-4">{{
              unread
            }}</span>
          </template>
        </SidebarItem>
      </template>

      <div class="flex h-[28rem] w-80 flex-col">
        <div
          class="flex shrink-0 items-center justify-between border-b border-outline-gray-1 px-3 py-2"
        >
          <h2 class="text-base-semibold text-ink-gray-8">Notifications</h2>
          <Button
            variant="ghost"
            label="Mark all read"
            :disabled="unread === 0"
            @click="markAllRead"
          />
        </div>
        <p
          v-if="!shown.length"
          class="flex flex-1 items-center justify-center px-4 py-8 text-p-sm text-ink-gray-5"
        >
          No notifications
        </p>
        <ScrollArea v-else class="min-h-0 flex-1" viewport-class="pb-2">
          <List :row-height="76" class="list-row-px-3">
            <ListRows :items="shown" v-slot="{ item }">
              <ListRow @click="openNotification(item)">
                <ListCell>
                  <span class="relative">
                    <Avatar size="lg" :label="item.actor" :image="item.image" />
                    <span
                      class="absolute -bottom-1 -right-1 flex size-[18px] items-center justify-center rounded-full bg-surface-base"
                      aria-hidden="true"
                    >
                      <span :class="item.icon" class="size-3 text-ink-gray-6" />
                    </span>
                  </span>
                </ListCell>
                <ListCell class="min-w-0">
                  <div class="min-w-0 flex-1 space-y-1 text-left">
                    <p
                      class="line-clamp-2 break-words text-p-base text-ink-gray-7"
                    >
                      <span class="text-base-medium text-ink-gray-8">{{
                        item.actor
                      }}</span>
                      {{ item.verb }}
                      <span class="text-base-medium text-ink-gray-8">{{
                        item.target
                      }}</span>
                    </p>
                    <p class="text-xs text-ink-gray-5">{{ item.time }}</p>
                  </div>
                </ListCell>
                <ListCell class="w-2 justify-end">
                  <span
                    v-if="!item.read"
                    class="size-2 rounded-full bg-surface-amber-7"
                    role="img"
                    aria-label="Unread"
                  />
                </ListCell>
              </ListRow>
            </ListRows>
          </List>
        </ScrollArea>
      </div>
    </Popover>

    <SidebarItem
      label="Settings"
      icon="lucide-settings"
      @click="settingsOpen = true"
    />

    <Dropdown
      :options="accountOptions"
      :side="collapsed ? 'right' : 'top'"
      :align="collapsed ? 'end' : 'start'"
    >
      <SidebarItem :label="user.name" aria-label="Account">
        <template #prefix>
          <Avatar
            size="sm"
            :label="user.name"
            :image="user.image"
            class="-mx-0.5"
          />
        </template>
        <template #suffix>
          <span
            class="lucide-chevron-up me-2 size-4 text-ink-gray-5"
            aria-hidden="true"
          />
        </template>
      </SidebarItem>
    </Dropdown>
  </div>

  <SettingsDialog v-model:open="settingsOpen" v-model:tab="tab">
    <SettingsSidebar>
      <SettingsNavGroup label="Account">
        <SettingsNavItem value="profile">
          <template #prefix>
            <Avatar
              size="xs"
              :label="user.name"
              :image="user.image"
              class="shrink-0"
            />
          </template>
          Profile
        </SettingsNavItem>
        <SettingsNavItem value="preferences">
          <template #prefix>
            <span
              class="lucide-sliders-horizontal size-4 shrink-0 text-ink-gray-6"
              aria-hidden="true"
            />
          </template>
          Preferences
        </SettingsNavItem>
      </SettingsNavGroup>
      <SettingsNavGroup :label="app.group">
        <SettingsNavItem value="app">
          <template #prefix>
            <span
              :class="app.icon"
              class="size-4 shrink-0 text-ink-gray-6"
              aria-hidden="true"
            />
          </template>
          {{ app.label }}
        </SettingsNavItem>
      </SettingsNavGroup>
    </SettingsSidebar>

    <SettingsContent>
      <SettingsPanel value="profile">
        <SettingsHeader title="Profile" />
        <SettingsBody>
          <div class="divide-y divide-outline-gray-1">
            <SettingsRow
              title="Profile picture"
              description="Shown next to your name across the app."
            >
              <Avatar size="2xl" :label="user.name" :image="user.image" />
            </SettingsRow>
            <SettingsRow title="Name" description="How teammates see you.">
              <TextInput v-model="name" class="w-56" aria-label="Name" />
            </SettingsRow>
            <SettingsRow title="Email" description="Used to sign in.">
              <TextInput
                :model-value="user.email"
                disabled
                class="w-56"
                aria-label="Email"
              />
            </SettingsRow>
          </div>
        </SettingsBody>
      </SettingsPanel>

      <SettingsPanel value="preferences">
        <SettingsHeader title="Preferences" />
        <SettingsBody>
          <div class="divide-y divide-outline-gray-1">
            <SettingsRow
              title="Appearance"
              description="Choose a light, dark or system-matched interface."
            >
              <Select
                :model-value="colorScheme"
                :options="themeOptions"
                aria-label="Appearance"
                @update:model-value="setColorScheme"
              />
            </SettingsRow>
            <SettingsRow
              title="Time zone"
              description="Your local time zone for dates and times."
            >
              <Select
                v-model="timeZone"
                :options="zones"
                aria-label="Time zone"
              />
            </SettingsRow>
          </div>
        </SettingsBody>
      </SettingsPanel>

      <SettingsPanel value="app">
        <SettingsHeader :title="app.title" />
        <SettingsBody>
          <div class="divide-y divide-outline-gray-1">
            <SettingsRow
              v-for="row in appRows"
              :key="row.title"
              :title="row.title"
              :description="row.description"
            >
              <Switch v-if="row.options === undefined" v-model="row.value" />
              <Select
                v-else
                v-model="row.value"
                :options="row.options"
                :aria-label="row.title"
              />
            </SettingsRow>
          </div>
        </SettingsBody>
      </SettingsPanel>
    </SettingsContent>
  </SettingsDialog>

  <KeyboardShortcutsDialog v-if="shortcuts" v-model:open="shortcutsOpen" />
</template>
