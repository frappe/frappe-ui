<script setup>
import { computed, h, inject, reactive, ref } from 'vue'
import {
  Avatar,
  Badge,
  BottomSheet,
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
import { List, ListCell, ListRow } from 'frappe-ui/list'
import NotificationList from './NotificationList.vue'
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
  // A phone has no sidebar: with `phone` the stack is left out and the bell and
  // the account open as sheets, driven by `v-model:notifications-open` and
  // `v-model:you-open`. `more` adds the app's other destinations to the
  // account sheet: [{ label, icon, route?, count?, onClick? }].
  phone: { type: Boolean, default: false },
  more: { type: Array, default: () => [] },
})
const notificationsOpen = defineModel('notificationsOpen', {
  type: Boolean,
  default: false,
})
const youOpen = defineModel('youOpen', { type: Boolean, default: false })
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
defineExpose({ unread })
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
  <div
    v-if="!phone"
    class="hidden shrink-0 space-y-0.5 px-2 pb-2 pt-1 sm:block"
  >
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
          <NotificationList :items="shown" @open="openNotification" />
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

  <template v-if="phone">
    <BottomSheet v-model:open="notificationsOpen" title="Notifications">
      <div class="pb-6">
        <div class="flex justify-end px-3 pb-1">
          <Button
            variant="ghost"
            label="Mark all read"
            :disabled="unread === 0"
            @click="markAllRead"
          />
        </div>
        <p
          v-if="!shown.length"
          class="px-4 py-8 text-center text-p-sm text-ink-gray-5"
        >
          No notifications
        </p>
        <NotificationList
          v-else
          :items="shown"
          @open="(n) => (n.read = true)"
        />
      </div>
    </BottomSheet>

    <BottomSheet v-model:open="youOpen" title="You">
      <div class="px-2 pb-6">
        <div class="flex items-center gap-3 px-3 pb-2 pt-1">
          <Avatar size="2xl" :label="user.name" :image="user.image" />
          <div class="min-w-0">
            <p class="truncate text-lg-semibold text-ink-gray-8">
              {{ user.name }}
            </p>
            <p class="truncate text-p-sm text-ink-gray-5">{{ user.email }}</p>
          </div>
        </div>
        <slot name="you" />
        <List>
          <ListRow
            v-if="notifications"
            class="h-11 rounded-5"
            @click="((youOpen = false), (notificationsOpen = true))"
          >
            <ListCell>
              <span
                class="lucide-bell size-5 text-ink-gray-5"
                aria-hidden="true"
              />
            </ListCell>
            <ListCell>
              <span class="truncate text-lg text-ink-gray-8"
                >Notifications</span
              >
            </ListCell>
            <ListCell class="justify-end">
              <Badge v-if="unread">{{ unread }}</Badge>
            </ListCell>
          </ListRow>
          <ListRow
            v-for="item in more"
            :key="item.label"
            :route="item.route"
            class="h-11 rounded-5"
            @click="((youOpen = false), item.onClick?.())"
          >
            <ListCell>
              <span
                :class="item.icon"
                class="size-5 text-ink-gray-5"
                aria-hidden="true"
              />
            </ListCell>
            <ListCell>
              <span class="truncate text-lg text-ink-gray-8">{{
                item.label
              }}</span>
            </ListCell>
            <ListCell class="justify-end">
              <Badge v-if="item.count">{{ item.count }}</Badge>
            </ListCell>
          </ListRow>
          <ListRow
            class="h-11 rounded-5"
            @click="((youOpen = false), (settingsOpen = true))"
          >
            <ListCell>
              <span
                class="lucide-settings size-5 text-ink-gray-5"
                aria-hidden="true"
              />
            </ListCell>
            <ListCell>
              <span class="truncate text-lg text-ink-gray-8">Settings</span>
            </ListCell>
            <ListCell />
          </ListRow>
          <ListRow
            class="h-11 rounded-5"
            @click="
              ((youOpen = false), toast.info('Logging out is off in this demo'))
            "
          >
            <ListCell>
              <span
                class="lucide-log-out size-5 text-ink-gray-5"
                aria-hidden="true"
              />
            </ListCell>
            <ListCell>
              <span class="truncate text-lg text-ink-gray-8">Log out</span>
            </ListCell>
            <ListCell />
          </ListRow>
        </List>
      </div>
    </BottomSheet>
  </template>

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
