<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useIntersectionObserver } from '@vueuse/core'
import { Button, Checkbox, ScrollArea, Skeleton, Spinner } from 'frappe-ui'
import { List, ListCell, ListGroup, ListRow, ListRows } from 'frappe-ui/list'
import SuiteRow from './SuiteRow.vue'
import { usePhone } from '../../shell/phone'
import SuiteSearchEmpty from './SuiteSearchEmpty.vue'
import { useSearchNav } from './search'
import { dateGroup, dateGroupLabel, isUnread, threadTime } from './format'
import {
  archive,
  setSeen,
  toggleFilter,
  toggleStar,
  trash,
  ui,
  viewTitle,
  type FilterKey,
} from './store'
import type { Thread, ViewKey } from './types'

// The list pane: toolbar, search header, date groups and every list state.
const props = defineProps<{
  view: ViewKey
  rows: Thread[]
  state: 'ready' | 'loading' | 'error'
  activeId?: string
}>()

const emit = defineEmits<{
  (event: 'open', id: string): void
  (event: 'retry'): void
}>()

const outgoing = computed(
  () => props.view === 'sent' || props.view === 'drafts',
)
// A committed search is a view of its own: same list, a count instead of the chips.
const searching = computed(() => props.view === 'search')
const nav = useSearchNav()
const query = nav.query
const countLabel = computed(() =>
  props.state === 'loading'
    ? 'Searching…'
    : props.rows.length === 1
      ? '1 result'
      : `${props.rows.length} results`,
)

// ---- Toolbar -------------------------------------------------------------------

const CHIPS: { key: FilterKey | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'starred', label: 'Starred' },
  { key: 'attachments', label: 'Has attachments' },
]
const chipActive = (key: FilterKey | 'all') =>
  key === 'all' ? ui.filters.length === 0 : ui.filters.includes(key)

// On a phone the checkboxes and bulk actions live in the page header, and only while selecting.
const phone = usePhone()
const selecting = computed(() => phone.value && ui.selected.length > 0)

const allSelected = computed(
  () =>
    props.rows.length > 0 &&
    props.rows.every((t) => ui.selected.includes(t.id)),
)
const someSelected = computed(
  () => ui.selected.length > 0 && !allSelected.value,
)
function toggleAll(value: boolean | 1 | 0) {
  ui.selected = value ? props.rows.map((t) => t.id) : []
}

const selectedRows = computed(() =>
  props.rows.filter((t) => ui.selected.includes(t.id)),
)
const selectedUnread = computed(() => selectedRows.value.some(isUnread))

const refreshing = ref(false)
function refresh() {
  refreshing.value = true
  setTimeout(() => (refreshing.value = false), 700)
}

const removeSearchFilters = () => nav.replace(query.value.text, [])

// ---- Groups and paging -----------------------------------------------------------

const PAGE = 50
const limit = ref(PAGE)
watch(
  () => [props.view, ui.tab, ui.filters.join(), props.rows.length],
  () => (limit.value = PAGE),
)

const shown = computed(() => props.rows.slice(0, limit.value))
const groups = computed(() => {
  const out: { key: string; label: string; rows: Thread[] }[] = []
  for (const t of shown.value) {
    const key = dateGroup(threadTime(t))
    const last = out[out.length - 1]
    if (last && last.key === key) last.rows.push(t)
    else out.push({ key, label: dateGroupLabel(key), rows: [t] })
  }
  return out
})

const sentinel = ref<HTMLElement | null>(null)
const hasMore = computed(() => limit.value < props.rows.length)
useIntersectionObserver(sentinel, ([entry]) => {
  if (entry?.isIntersecting && hasMore.value) limit.value += PAGE
})

const isCollapsed = (key: string) => ui.collapsed.includes(key)
const toggleGroup = (key: string) =>
  (ui.collapsed = isCollapsed(key)
    ? ui.collapsed.filter((k) => k !== key)
    : [...ui.collapsed, key])

// ---- Loading ghost -----------------------------------------------------------------
// Rows the skeleton draws: a ghost of SuiteRow, so nothing shifts when mail arrives.
// `chips` marks the rows that carry an attachment or folder chip row.
const GHOSTS = Array.from({ length: 9 }, (_, n) => ({
  id: `ghost-${n}`,
  name: 22 + ((n * 7) % 18),
  subject: 52 + ((n * 11) % 36),
  preview: 64 + ((n * 5) % 30),
  date: n % 3 === 0 ? 12 : 9,
  chips: n % 3 === 0 ? 2 : n % 3 === 1 ? 1 : 0,
}))

// ---- Empty copy ------------------------------------------------------------------

const folderName = computed(() => viewTitle(props.view))
const filtered = computed(() => ui.filters.length > 0)
</script>

<template>
  <section class="flex h-full min-h-0 min-w-0 flex-1 flex-col">
    <!-- Toolbar. Bulk actions take over the chips while rows are selected. -->
    <div
      class="flex h-12 shrink-0 items-center gap-2 border-b border-outline-gray-1 px-5"
    >
      <Checkbox
        v-if="!phone"
        class="mr-2 shrink-0"
        :model-value="allSelected"
        :indeterminate="someSelected"
        aria-label="Select all"
        :disabled="!rows.length"
        @update:model-value="toggleAll"
      />

      <template v-if="ui.selected.length && !phone">
        <span class="shrink-0 text-sm text-ink-gray-7"
          >{{ ui.selected.length }} selected</span
        >
        <div class="ml-auto flex items-center gap-0.5">
          <Button
            variant="ghost"
            :icon="selectedUnread ? 'lucide-mail-open' : 'lucide-mail'"
            :label="selectedUnread ? 'Mark as read' : 'Mark as unread'"
            :tooltip="selectedUnread ? 'Mark as Read' : 'Mark as Unread'"
            @click="setSeen(ui.selected.slice(), selectedUnread)"
          />
          <Button
            variant="ghost"
            icon="lucide-archive"
            label="Archive"
            tooltip="Archive"
            @click="archive(ui.selected.slice())"
          />
          <Button
            variant="ghost"
            icon="lucide-trash-2"
            label="Move to Trash"
            tooltip="Move to Trash"
            @click="trash(ui.selected.slice())"
          />
        </div>
      </template>

      <template v-else>
        <span
          v-if="searching"
          class="min-w-0 flex-1 truncate text-sm text-ink-gray-6"
          aria-live="polite"
          >{{ countLabel }}</span
        >
        <div
          v-else
          class="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-1"
        >
          <Button
            v-for="chip in CHIPS"
            :key="chip.key"
            class="shrink-0 rounded-4"
            :class="chipActive(chip.key) ? '[button&]:bg-surface-gray-3' : ''"
            :variant="chipActive(chip.key) ? 'subtle' : 'outline'"
            :label="chip.label"
            @click="toggleFilter(chip.key)"
          />
        </div>
        <Button
          v-if="!searching"
          variant="ghost"
          icon="lucide-refresh-cw"
          label="Refresh"
          tooltip="Refresh"
          class="shrink-0"
          :loading="refreshing"
          @click="refresh"
        />
      </template>
    </div>

    <!-- Loading: a ghost of the real list. Same List, inset, row, gap and slots as SuiteRow;
         each bar sits in a line box with the real text size, so the line heights match. -->
    <div
      v-if="state === 'loading'"
      class="pointer-events-none min-h-0 flex-1 overflow-hidden"
      role="status"
      aria-label="Loading mail"
    >
      <List class="list-row-px-3 px-2" :columns="['minmax(0,1fr)']">
        <ListGroup sticky>
          <template #label>
            <div class="flex h-8 w-full items-center gap-1.5">
              <span class="size-3.5 shrink-0" aria-hidden="true" />
              <Skeleton class="h-3 w-14 rounded-1" />
            </div>
          </template>
          <ListRows :items="GHOSTS" v-slot="{ item }">
            <ListRow
              data-interactive
              class="relative mb-1 select-none sm:rounded-[10px] [&>[data-slot=list-divider]]:-top-0.5 [&>[data-slot=list-divider]]:ml-[30px]"
            >
              <ListCell>
                <div
                  class="relative flex w-full min-w-0 items-start gap-4 py-2"
                >
                  <div class="flex h-[19px] w-3.5 shrink-0 items-center">
                    <Skeleton class="size-3.5 rounded-1" />
                  </div>
                  <div class="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div class="h-[19px] text-base">
                      <Skeleton
                        class="inline-block h-3.5 rounded-1 align-middle"
                        :style="{ width: `${item.name}%` }"
                      />
                    </div>
                    <div class="text-sm">
                      <Skeleton
                        class="inline-block h-3 rounded-1 align-middle"
                        :style="{ width: `${item.subject}%` }"
                      />
                    </div>
                    <div class="text-sm">
                      <Skeleton
                        class="inline-block h-3 rounded-1 align-middle"
                        :style="{ width: `${item.preview}%` }"
                      />
                    </div>
                    <div
                      v-if="item.chips"
                      class="mt-1.5 flex min-w-0 items-center gap-1.5"
                    >
                      <Skeleton
                        v-if="item.chips === 2"
                        class="h-7 w-24 shrink-0 rounded-full"
                      />
                      <Skeleton
                        v-if="item.chips === 2"
                        class="h-7 w-24 shrink-0 rounded-full"
                      />
                      <Skeleton class="h-6 w-14 shrink-0 rounded-full" />
                    </div>
                  </div>
                  <div class="w-20 shrink-0 pt-0.5 text-right text-xs">
                    <Skeleton
                      class="inline-block h-3 rounded-1 align-middle"
                      :style="{ width: `${item.date * 4}px` }"
                    />
                  </div>
                </div>
              </ListCell>
            </ListRow>
          </ListRows>
        </ListGroup>
      </List>
    </div>

    <!-- Error: Suite's load error with Retry. -->
    <div
      v-else-if="state === 'error'"
      class="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6 text-center"
    >
      <p class="text-p-base-medium text-ink-gray-8">Could not load the list.</p>
      <p class="max-w-xs text-p-sm text-ink-gray-5">
        Check your connection and try again.
      </p>
      <Button label="Retry" @click="emit('retry')" />
    </div>

    <!-- Nothing to show: no search match, a filter that hides everything, or an empty folder. -->
    <div
      v-else-if="!rows.length"
      class="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6 text-center"
    >
      <SuiteSearchEmpty
        v-if="searching"
        :text="query.text"
        :filtered="query.filters.length > 0"
        :idle="!query.text && !query.filters.length"
        @remove-filters="removeSearchFilters"
      />
      <template v-else-if="filtered">
        <div class="rounded-full bg-surface-gray-2 p-3 text-ink-gray-5">
          <span class="lucide-filter-x size-6" aria-hidden="true" />
        </div>
        <p class="text-p-base-medium text-ink-gray-8">
          No mails found for the selected filter.
        </p>
        <Button label="Remove filters" @click="toggleFilter('all')" />
      </template>
      <template v-else>
        <div class="rounded-full bg-surface-gray-2 p-3 text-ink-gray-5">
          <span class="lucide-mail-open size-6" aria-hidden="true" />
        </div>
        <p class="text-p-base-medium text-ink-gray-8">
          No mails in {{ folderName }}.
        </p>
      </template>
    </div>

    <ScrollArea v-else class="min-h-0 flex-1">
      <!-- Rows are inset from the pane edges by 0.5rem, so their rounded hover
           surface floats free; the 0.75rem row padding keeps the content where it was. -->
      <List class="list-row-px-3 px-2" :columns="['minmax(0,1fr)']">
        <ListGroup v-for="group in groups" :key="group.key" sticky>
          <template #label>
            <button
              type="button"
              class="flex h-8 w-full items-center gap-1.5 text-xs-semibold text-ink-gray-5 transition-colors hover:text-ink-gray-7"
              :aria-expanded="!isCollapsed(group.key)"
              @click="toggleGroup(group.key)"
            >
              <span
                class="size-3.5 shrink-0"
                :class="
                  isCollapsed(group.key)
                    ? 'lucide-chevron-right'
                    : 'lucide-chevron-down'
                "
                aria-hidden="true"
              />
              {{ group.label }}
            </button>
          </template>
          <ListRows
            v-if="!isCollapsed(group.key)"
            :items="group.rows"
            v-slot="{ item }"
          >
            <SuiteRow
              :thread="item as Thread"
              :outgoing="outgoing"
              :selected="ui.selected.includes(item.id)"
              :active="item.id === activeId"
              :folder-chips="!view.startsWith('folder:')"
              :selecting="selecting"
              @open="emit('open', item.id)"
              @select="
                (on) =>
                  (ui.selected = on
                    ? [...ui.selected, item.id]
                    : ui.selected.filter((id) => id !== item.id))
              "
              @archive="archive([item.id])"
              @trash="trash([item.id])"
              @toggle-read="setSeen([item.id], isUnread(item as Thread))"
              @star="toggleStar(item.id)"
            />
          </ListRows>
        </ListGroup>
      </List>

      <div
        v-if="hasMore"
        ref="sentinel"
        class="flex h-14 items-center justify-center"
      >
        <Spinner class="size-4 text-ink-gray-5" />
      </div>
      <!-- Room under the last row for the phone's Compose button. -->
      <div class="h-20 sm:hidden" aria-hidden="true" />
    </ScrollArea>
  </section>
</template>
