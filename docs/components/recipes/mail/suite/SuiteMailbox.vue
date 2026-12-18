<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import { useRecipeState } from '../../shell/recipeState'
import {
  Avatar,
  Badge,
  BottomSheet,
  Breadcrumbs,
  Button,
  DesktopShell,
  KeyboardShortcut,
  KeyboardShortcutsDialog,
  MobileNav,
  MobileNavItem,
  MobileShell,
  PageHeader,
  PageHeaderMobile,
  Sidebar,
  TabList,
  TabTrigger,
  Tabs,
  Tooltip,
  useKeyboardShortcut,
} from 'frappe-ui'
import SuiteSidebar from './SuiteSidebar.vue'
import SidebarFooter from '../../shell/SidebarFooter.vue'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import { providePhone } from '../../shell/phone'
import { mailSettings, notifications } from './account'
import SidebarEdgeToggle from '../../shell/SidebarEdgeToggle.vue'
import SuiteList from './SuiteList.vue'
import SuiteThread from './SuiteThread.vue'
import SuiteComposeDialog from './SuiteComposeDialog.vue'
import SuiteSearchDialog from './SuiteSearchDialog.vue'
import SuiteSearchHeader from './SuiteSearchHeader.vue'
import SuiteReadingIllustration from './SuiteReadingIllustration.vue'
import SuitePhoneSearch from './SuitePhoneSearch.vue'
import SuitePhoneRecents from './SuitePhoneRecents.vue'
import { listPath, threadPath } from './routes'
import { searchThreads, searchUi, useSearchNav } from './search'
import {
  CATEGORIES,
  archive,
  byId,
  categoryUnread,
  openThread,
  rowsFor,
  setSeen,
  trash,
  ui,
  undoLast,
  useDataset,
  viewTitle,
} from './store'
import { ME, isUnread } from './format'
import type { Category, ViewKey } from './types'

// Suite's mail page: sidebar, list and thread. On a phone the list is the page
// and the thread slides over it, full width.
const props = defineProps<{ view: ViewKey; threadId?: string }>()

const router = useRouter()
const route = useRoute()
const isPhone = useMediaQuery('(max-width: 639px)')
// The thread, the compose sheet and the list read this to draw their phone form.
providePhone(isPhone)
const { query } = useSearchNav()

// Bulk actions that do not fit the phone header's two slots.
const selectedUnread = computed(() =>
  rows.value.some((t) => ui.selected.includes(t.id) && isUnread(t)),
)
const selectionOptions = computed(() => [
  {
    label: selectedUnread.value ? 'Mark as read' : 'Mark as unread',
    icon: selectedUnread.value ? 'lucide-mail-open' : 'lucide-mail',
    onClick: () => setSeen(ui.selected.slice(), selectedUnread.value),
  },
])

// ---- States, named as the brief names them ----------------------------------------

const demo = useRecipeState('State', [
  'Default',
  'First use',
  'No results',
  'Loading',
  'Error',
  'Long text',
  'Many items',
])

const retrying = ref(false)
watch(
  demo,
  (state, before) => {
    useDataset(
      state === 'First use'
        ? 'empty'
        : state === 'Long text'
          ? 'long'
          : state === 'Many items'
            ? 'many'
            : 'base',
    )
    searchUi.failed = state === 'Error'
    // No results: a search that finds nothing. Desktop opens the dialog on it,
    // the phone lands on the search page.
    if (state === 'No results') {
      if (isPhone.value)
        router.push({ path: '/search', query: { q: 'quarterly lanterns' } })
      else {
        searchUi.preset = 'quarterly lanterns'
        searchUi.open = true
      }
    } else if (before === 'No results') {
      searchUi.open = false
      if (props.view === 'search') router.push('/')
    }
  },
  { immediate: true },
)

// `?state=loading` holds the Loading state from the URL, so it can be opened and checked directly.
const forceLoading = computed(() => route.query.state === 'loading')
const listState = computed<'ready' | 'loading' | 'error'>(() =>
  retrying.value || forceLoading.value || demo.value === 'Loading'
    ? 'loading'
    : demo.value === 'Error'
      ? 'error'
      : 'ready',
)

function retry() {
  retrying.value = true
  setTimeout(() => {
    retrying.value = false
    demo.value = 'Default'
  }, 900)
}
searchUi.retry = retry

// ---- Search ----------------------------------------------------------------------------

function openSearch() {
  if (isPhone.value) {
    if (props.view !== 'search') router.push('/search')
  } else {
    searchUi.preset = null
    searchUi.open = true
  }
}

// `?search=words from:maya` on any page opens the dialog with that query.
watch(
  () => route.query.search,
  (value) => {
    if (value === undefined) return
    const q = value ? String(value) : ''
    if (isPhone.value) router.replace({ path: '/search', query: { q } })
    else {
      searchUi.preset = q
      searchUi.open = true
    }
  },
  { immediate: true },
)
watch(
  () => searchUi.open,
  (open) => {
    if (!open && route.query.search !== undefined)
      router.replace({ query: { ...route.query, search: undefined } })
  },
)

const hasQuery = computed(
  () => !!query.value.text || query.value.filters.length > 0,
)

// ---- Rows and navigation ---------------------------------------------------------------

const rows = computed(() =>
  props.view === 'search'
    ? searchThreads(query.value.text, query.value.filters)
    : rowsFor(props.view),
)
const index = computed(() =>
  rows.value.findIndex((t) => t.id === props.threadId),
)

// The thread reads as it opens, whether you clicked a row or followed a link.
watch(
  () => props.threadId,
  (id) => id && openThread(id),
  { immediate: true },
)

// A different folder starts fresh: no selection, no chips.
watch(
  () => props.view,
  () => {
    ui.selected = []
    ui.filters = []
  },
)

// A thread opened from search keeps the search beside it.
const where = (path: string) => ({
  path,
  query: props.view === 'search' ? { q: route.query.q } : undefined,
})

function open(id: string) {
  const t = byId(id)
  if (!t) return
  if (t.mailbox === 'drafts') {
    ui.compose = { draftId: id }
    return
  }
  router.push(where(threadPath(props.view, id)))
}

const closeThread = () => router.push(where(listPath(props.view)))
const go = (i: number) => rows.value[i] && open(rows.value[i].id)

// ---- Header ------------------------------------------------------------------------------

const crumbs = computed(() => [{ label: viewTitle(props.view) }])
const isInbox = computed(() => props.view === 'inbox')
const tab = computed({
  get: () => ui.tab,
  set: (value) => (ui.tab = value as Category | 'all'),
})
const unreadLabel = (value: Category | 'all') => {
  const n = categoryUnread(value)
  return n > 99 ? '99+' : String(n)
}

const menuOpen = ref(false)
// The phone's bell and account sheets, opened from the bar's last tab.
const youOpen = ref(false)
const notificationsOpen = ref(false)
const user = computed(() => ({ name: ME.name || ME.email, email: ME.email }))
const helpOpen = ref(false)
const threadRef = ref<InstanceType<typeof SuiteThread> | null>(null)

// ---- Shortcuts -------------------------------------------------------------------------------

const hasThread = computed(() => !!props.threadId && !!byId(props.threadId))
const current = () => (props.threadId ? byId(props.threadId) : null)

const key = (
  combo: string,
  description: string,
  handler: () => void,
  enabled: () => boolean = () => true,
) =>
  useKeyboardShortcut({ combo, description, group: 'Mail', handler, enabled })

key('C', 'Compose', () => (ui.compose = {}))
key('Slash', 'Search', openSearch)
key('Mod+K', 'Search', openSearch)
key('E', 'Archive', () => {
  if (hasThread.value) {
    archive([props.threadId!])
    closeThread()
  } else if (ui.selected.length) archive(ui.selected.slice())
})
key('Delete', 'Move to Trash', () => {
  if (hasThread.value) {
    trash([props.threadId!])
    closeThread()
  } else if (ui.selected.length) trash(ui.selected.slice())
})
key('U', 'Mark as unread', () => {
  const t = current()
  if (t && !isUnread(t)) setSeen([t.id], false)
})
key('Shift+U', 'Mark as read', () => {
  const t = current()
  if (t && isUnread(t)) setSeen([t.id], true)
})
key(
  'J',
  'Next conversation',
  () => go(index.value + 1),
  () => hasThread.value,
)
key(
  'ArrowDown',
  'Next conversation',
  () => go(index.value + 1),
  () => hasThread.value,
)
key(
  'K',
  'Previous conversation',
  () => go(index.value - 1),
  () => hasThread.value,
)
key(
  'ArrowUp',
  'Previous conversation',
  () => go(index.value - 1),
  () => hasThread.value,
)
key(
  'R',
  'Reply',
  () => threadRef.value?.openReply(false),
  () => hasThread.value,
)
key(
  'Shift+R',
  'Reply All',
  () => threadRef.value?.openReply(true),
  () => hasThread.value,
)
key(
  'F',
  'Forward',
  () => threadRef.value?.forward(),
  () => hasThread.value,
)
key('Escape', 'Close conversation', closeThread, () => hasThread.value)
key('Mod+Z', 'Undo', undoLast)
useKeyboardShortcut({
  combo: 'Shift+Slash',
  description: 'Show keyboard shortcuts',
  group: 'General',
  allowInDialog: true,
  handler: () => (helpOpen.value = !helpOpen.value),
})
</script>

<template>
  <!-- Phone: a tab bar over the mailboxes. The list is the page; a thread
       replaces it, with Back in the header and no tab bar. -->
  <MobileShell v-if="isPhone">
    <template v-if="threadId">
      <SuiteThread
        ref="threadRef"
        :thread-id="threadId"
        :state="listState"
        :has-prev="index > 0"
        :has-next="index >= 0 && index < rows.length - 1"
        @back="closeThread"
        @prev="go(index - 1)"
        @next="go(index + 1)"
      />
    </template>
    <template v-else>
      <SuitePhoneSearch v-if="view === 'search'" />
      <template v-else>
        <!-- Selecting: the header counts the rows and carries the bulk actions. -->
        <PageHeaderMobile
          v-if="ui.selected.length"
          :title="`${ui.selected.length} selected`"
        >
          <template #prefix>
            <Button
              variant="ghost"
              icon="lucide-x"
              label="Cancel selection"
              @click="ui.selected = []"
            />
          </template>
          <template #suffix>
            <div class="flex items-center">
              <Button
                variant="ghost"
                icon="lucide-archive"
                label="Archive"
                @click="archive(ui.selected.slice())"
              />
              <Button
                variant="ghost"
                icon="lucide-trash-2"
                label="Move to Trash"
                @click="trash(ui.selected.slice())"
              />
              <PhoneDropdown :options="selectionOptions" title="Selected mail">
                <Button
                  variant="ghost"
                  icon="lucide-ellipsis"
                  label="More actions"
                />
              </PhoneDropdown>
            </div>
          </template>
        </PageHeaderMobile>
        <PageHeaderMobile v-else :title="viewTitle(view)">
          <template #prefix>
            <Button
              variant="ghost"
              icon="lucide-menu"
              label="Open menu"
              @click="menuOpen = true"
            />
          </template>
          <template #suffix>
            <div class="flex items-center">
              <Button
                variant="ghost"
                icon="lucide-search"
                label="Search"
                @click="openSearch"
              />
              <Button
                variant="ghost"
                icon="lucide-square-pen"
                label="Compose"
                @click="ui.compose = {}"
              />
            </div>
          </template>
        </PageHeaderMobile>
        <!-- The wrapper draws the rail; the list overlaps it by 1px so the active underline sits on it. -->
        <Tabs
          v-if="isInbox"
          v-model="tab"
          class="shrink-0 border-b border-outline-gray-1"
        >
          <TabList
            variant="underline"
            class="-mb-px h-[45px] overflow-x-auto px-5 pb-px [scrollbar-width:none] [div&]:border-b-0 [&_[data-slot=tab-indicator]]:translate-y-0"
          >
            <TabTrigger
              v-for="c in CATEGORIES"
              :key="c.value"
              :value="c.value"
              :label="c.label"
              :icon-left="c.icon"
            >
              <template #suffix>
                <Badge
                  v-if="categoryUnread(c.value)"
                  variant="subtle"
                  theme="gray"
                  size="sm"
                  :label="unreadLabel(c.value)"
                />
              </template>
            </TabTrigger>
          </TabList>
        </Tabs>
      </template>
    </template>

    <!-- The list stays mounted under a thread, so Back lands where you left. -->
    <div v-show="!threadId" class="flex h-full min-h-0 flex-col">
      <SuitePhoneRecents v-if="view === 'search' && !hasQuery" />
      <SuiteList
        v-else
        :view="view"
        :rows="rows"
        :state="listState"
        @open="open"
        @retry="retry"
      />
    </div>

    <BottomSheet v-model:open="menuOpen" title="Mail">
      <div class="flex h-[60vh] flex-col">
        <SuiteSidebar :shell="false" @navigate="menuOpen = false" />
      </div>
    </BottomSheet>
    <SidebarFooter
      v-model:you-open="youOpen"
      v-model:notifications-open="notificationsOpen"
      phone
      :user="user"
      :notifications="notifications"
      :app="mailSettings"
      :shortcuts="false"
    />

    <template v-if="!threadId && view !== 'search'" #nav>
      <MobileNav>
        <!-- The demo's routes sit under its own base path, so the current mailbox is passed in. -->
        <MobileNavItem
          label="Inbox"
          icon="lucide-inbox"
          route="/"
          :active="view === 'inbox'"
        />
        <MobileNavItem
          label="Starred"
          icon="lucide-star"
          route="/starred"
          :active="view === 'starred'"
        />
        <MobileNavItem
          label="Drafts"
          icon="lucide-file-pen-line"
          route="/drafts"
          :active="view === 'drafts'"
        />
        <MobileNavItem
          label="Sent"
          icon="lucide-send"
          route="/sent"
          :active="view === 'sent'"
        />
        <MobileNavItem label="You" :active="youOpen" @click="youOpen = true">
          <template #default="{ active }">
            <Avatar
              :label="user.name"
              size="md"
              :class="active ? 'ring-2 ring-outline-gray-4' : ''"
            />
          </template>
        </MobileNavItem>
      </MobileNav>
    </template>
  </MobileShell>

  <!-- Desktop: sidebar, list and thread side by side. -->
  <div v-else class="h-screen w-full bg-surface-base text-ink-gray-9">
    <DesktopShell :scroll="false">
      <template #sidebar>
        <Sidebar width="14rem" class="relative border-r">
          <SuiteSidebar @help="helpOpen = true" />
          <SidebarEdgeToggle />
        </Sidebar>
      </template>

      <PageHeader>
        <!-- The tab bar is the header: its rail is the header's bottom border. -->
        <Tabs v-if="isInbox" v-model="tab" class="min-w-0">
          <TabList
            variant="underline"
            class="-mb-px h-[49px] overflow-x-auto pb-px [scrollbar-width:none] [div&]:border-b-0 [&_[data-slot=tab-indicator]]:translate-y-0"
          >
            <TabTrigger
              v-for="c in CATEGORIES"
              :key="c.value"
              :value="c.value"
              :label="c.label"
              :icon-left="c.icon"
            >
              <template #suffix>
                <Badge
                  v-if="categoryUnread(c.value)"
                  variant="subtle"
                  theme="gray"
                  size="sm"
                  :label="unreadLabel(c.value)"
                />
              </template>
            </TabTrigger>
          </TabList>
        </Tabs>
        <Breadcrumbs v-else :items="crumbs" />

        <div class="flex items-center gap-2">
          <Tooltip>
            <template #content>
              <span class="flex items-center gap-1.5"
                >Search <KeyboardShortcut combo="Slash"
              /></span>
            </template>
            <Button
              variant="ghost"
              icon="lucide-search"
              label="Search"
              @click="openSearch"
            />
          </Tooltip>
          <Tooltip>
            <template #content>
              <span class="flex items-center gap-1.5"
                >Compose <KeyboardShortcut combo="C"
              /></span>
            </template>
            <Button
              variant="solid"
              theme="gray"
              icon-left="lucide-pencil"
              label="Compose"
              @click="ui.compose = {}"
            />
          </Tooltip>
        </div>
      </PageHeader>

      <div class="flex min-h-0 flex-1">
        <div
          class="flex w-[28rem] shrink-0 flex-col border-r border-outline-gray-1"
        >
          <SuiteSearchHeader v-if="view === 'search'" />
          <SuiteList
            :view="view"
            :rows="rows"
            :state="listState"
            :active-id="threadId"
            @open="open"
            @retry="retry"
          />
        </div>

        <SuiteThread
          v-if="threadId"
          ref="threadRef"
          :thread-id="threadId"
          :state="listState"
          :has-prev="index > 0"
          :has-next="index >= 0 && index < rows.length - 1"
          @back="closeThread"
          @prev="go(index - 1)"
          @next="go(index + 1)"
        />
        <div v-else class="flex min-w-0 flex-1 p-3">
          <div
            class="flex flex-1 flex-col items-center justify-center gap-3 rounded-4 bg-surface-gray-1 text-center"
          >
            <SuiteReadingIllustration />
            <p class="text-p-base text-ink-gray-6">
              Select an email to view the conversation.
            </p>
          </div>
        </div>
      </div>
    </DesktopShell>
  </div>

  <SuiteComposeDialog />
  <SuiteSearchDialog v-if="!isPhone" />
  <KeyboardShortcutsDialog v-model:open="helpOpen" />
</template>
