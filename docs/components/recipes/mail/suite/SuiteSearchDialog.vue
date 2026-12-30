<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useDebounceFn } from '@vueuse/core'
import { useRoute, useRouter } from 'vue-router'
import {
  Avatar,
  Badge,
  Button,
  DatePicker,
  FormControl,
  KeyboardShortcut,
  Spinner,
  Tooltip,
} from 'frappe-ui'
import {
  CommandPalette,
  CommandPaletteEmpty,
  CommandPaletteFooter,
  CommandPaletteGroup,
  CommandPaletteInput,
  CommandPaletteItem,
  CommandPaletteList,
} from 'frappe-ui/experimental'
import SuiteSearchEmpty from './SuiteSearchEmpty.vue'
import { displayName } from './format'
import { ui } from './store'
import {
  FOLDER_OPTIONS,
  HAS_OPTIONS,
  IS_OPTIONS,
  OPS,
  PROMPTS,
  attachmentCount,
  badgeLabel,
  clearRecents,
  contacts,
  forgetRecent,
  interlocutors,
  mailboxLabels,
  normalizeFilter,
  parseQuery,
  recentLabel,
  recents,
  remember,
  searchThreads,
  searchUi,
  serialize,
  setOp,
  shortDate,
  upsert,
  useSearchNav,
  type Filter,
  type Op,
  type Recent,
} from './search'
import type { Thread } from './types'

// Suite's mail search, built on frappe-ui's CommandPalette parts. Type words, add filters as
// `from:maya` (or from the Filters panel), pick a result, or press Enter to see all results.
// The palette owns the dialog, the field and the rows; the search itself is ranked in
// search.ts, so the palette's own filter is off.
const router = useRouter()
const route = useRoute()
const nav = useSearchNav()

const input = ref('')
const applied = ref<Filter[]>([])
const panel = ref(false)
// Whether a row has been picked, by the arrows or the pointer. Suggestions start on their first
// row; results and recent searches start with none picked, so Enter shows all results. The
// palette always keeps its highlight on a row, so this decides whether that row counts.
const armed = ref(false)

const isMac =
  typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
const placeholder = computed(() =>
  applied.value.length
    ? `Search · ${isMac ? '⌘⌫' : 'Ctrl+⌫'} removes last filter`
    : 'Search',
)

const mainInput = () =>
  document.querySelector<HTMLInputElement>(
    '[data-slot="command-palette-input"] input',
  )
const focusInput = () => nextTick(() => mainInput()?.focus())

// ---- Reading the input ----------------------------------------------------------------

// A trailing `op:partial` is a filter being typed.
const partial = computed(() => {
  const m = /(?:^|\s)([a-z]+):("[^"]*|[^\s"]*)$/i.exec(input.value)
  if (!m || !(OPS as readonly string[]).includes(m[1].toLowerCase()))
    return null
  return {
    op: m[1].toLowerCase() as Op,
    value: m[2].replace(/^"/, ''),
    start: input.value.length - m[0].trimStart().length,
  }
})

// `op:value ` followed by a space turns into a badge.
watch(input, (v) => {
  const next = v.replace(
    /(^|\s)([a-z]+):("[^"]*"|\S+)(?=\s)/gi,
    (all, pre, op, val) => {
      if (!(OPS as readonly string[]).includes(op.toLowerCase())) return all
      applied.value = upsert(applied.value, normalizeFilter(op, val))
      return pre
    },
  )
  if (next !== v) input.value = next
})

const textOnly = computed(() =>
  (partial.value
    ? input.value.slice(0, partial.value.start)
    : input.value
  ).trim(),
)
const queryKey = computed(() => serialize(textOnly.value, applied.value))
// Results follow typing after 180ms; a query handed in settles at once.
const settled = ref('')
const settle = useDebounceFn(() => (settled.value = queryKey.value), 180)
watch(queryKey, settle)
const searching = computed(
  () => !!queryKey.value && settled.value !== queryKey.value,
)
const asked = computed(() => parseQuery(settled.value))
const found = computed(() =>
  queryKey.value ? searchThreads(asked.value.text, asked.value.filters) : [],
)

const mode = computed<'suggest' | 'results' | 'idle'>(() =>
  partial.value ? 'suggest' : queryKey.value ? 'results' : 'idle',
)

// ---- What the list shows ------------------------------------------------------------------

type Item = {
  kind: 'suggestion' | 'result' | 'seeall' | 'recent'
  key: string
  op?: Op
  value?: string
  label?: string
  description?: string
  icon?: string
  person?: { name?: string; email: string }
  thread?: Thread
  recent?: Recent
}

const PEOPLE: Op[] = ['from', 'to', 'cc', 'bcc', 'with']

const suggestions = computed<Item[]>(() => {
  const p = partial.value
  if (!p) return []
  const v = p.value.toLowerCase()
  const choice = (
    list: { value: string; label: string; icon: string }[],
  ): Item[] =>
    list
      .filter((o) => o.label.toLowerCase().includes(v) || o.value.includes(v))
      .map((o) => ({
        kind: 'suggestion',
        key: `${p.op}-${o.value}`,
        op: p.op,
        value: o.value,
        label: o.label,
        icon: o.icon,
      }))
  let out: Item[] = []
  if (PEOPLE.includes(p.op))
    out = contacts()
      .filter((c) => `${c.name ?? ''} ${c.email}`.toLowerCase().includes(v))
      .slice(0, 6)
      .map((c) => ({
        kind: 'suggestion',
        key: `c-${c.email}`,
        op: p.op,
        value: c.email,
        person: c,
        label: displayName(c),
        description: c.name ? c.email : undefined,
      }))
  else if (p.op === 'in') out = choice(FOLDER_OPTIONS)
  else if (p.op === 'has') out = choice(HAS_OPTIONS)
  else if (p.op === 'is') out = choice(IS_OPTIONS)
  const typed = p.value.trim()
  const exact = out.some((o) => o.value?.toLowerCase() === typed.toLowerCase())
  const choiceOp = p.op === 'in' || p.op === 'has' || p.op === 'is'
  if (typed && !exact && (!choiceOp || !out.length))
    out.push({
      kind: 'suggestion',
      key: 'typed',
      op: p.op,
      value: typed,
      label: typed,
      icon: 'lucide-corner-down-left',
    })
  return out
})

const items = computed<Item[]>(() => {
  if (mode.value === 'suggest') return suggestions.value
  if (mode.value === 'idle')
    return recents.value.map((r, i) => ({
      kind: 'recent',
      key: `r${i}`,
      recent: r,
      label: recentLabel(r),
    }))
  if (searching.value || searchUi.failed) return []
  const list: Item[] = found.value
    .slice(0, 10)
    .map((t) => ({ kind: 'result', key: t.id, thread: t }))
  if (found.value.length > list.length)
    list.push({ kind: 'seeall', key: 'seeall' })
  return list
})

watch(items, () => (armed.value = mode.value === 'suggest'))

const seeAllLabel = computed(() =>
  asked.value.text
    ? `See all results for “${asked.value.text}”`
    : 'See all results for these filters',
)

// The footer's Enter hint follows the picked row.
function hintFor(key?: unknown) {
  const it = armed.value ? items.value.find((i) => i.key === key) : undefined
  if (!it)
    return mode.value === 'results' && !searching.value && !searchUi.failed
      ? 'to see all results'
      : ''
  return it.kind === 'result'
    ? 'to view thread'
    : it.kind === 'seeall'
      ? 'to see all results'
      : it.kind === 'recent'
        ? 'to open'
        : it.person
          ? 'to choose contact'
          : 'to apply filter'
}

const labelOf = (it: Item) =>
  it.kind === 'result'
    ? it.thread!.subject
    : it.kind === 'seeall'
      ? seeAllLabel.value
      : (it.label ?? '')

// ---- Acting -------------------------------------------------------------------------------

const close = () => (searchUi.open = false)

function apply(it: Item) {
  const p = partial.value
  if (!p || !it.op) return
  applied.value = upsert(applied.value, normalizeFilter(it.op, it.value ?? ''))
  input.value = input.value.slice(0, p.start)
  focusInput()
}

function commit() {
  const text = textOnly.value
  const filters = applied.value.map((f) => ({ ...f }))
  close()
  nav.commit(text, filters)
}

function openThread(t: Thread) {
  const q = serialize(textOnly.value, applied.value)
  remember(textOnly.value, applied.value)
  close()
  if (t.mailbox === 'drafts') {
    ui.compose = { draftId: t.id }
    return
  }
  router.push({ path: `/search/${t.id}`, query: { q } })
}

function restore(r: Recent) {
  input.value = r.text
  applied.value = r.filters.map((f) => ({ ...f }))
  focusInput()
}

function run(it: Item) {
  if (it.kind === 'suggestion') apply(it)
  else if (it.kind === 'result') openThread(it.thread!)
  else if (it.kind === 'seeall') commit()
  else restore(it.recent!)
}

function inNewTab(it?: Item) {
  const q = serialize(textOnly.value, applied.value)
  const path = it?.kind === 'result' ? `/search/${it.thread!.id}` : '/search'
  remember(textOnly.value, applied.value)
  window.open(router.resolve({ path, query: { q } }).href, '_blank')
}

// A click picks a row. Suggestions and recent searches change the query, so the palette stays open.
function onSelect(key: unknown, event: Event) {
  const it = items.value.find((i) => i.key === key)
  if (!it) return
  if (it.kind === 'suggestion' || it.kind === 'recent') event.preventDefault()
  run(it)
}

const pickedEl = () =>
  document.querySelector<HTMLElement>(
    '[data-slot="command-palette-item"][data-state="active"]',
  )
const pickedItem = () =>
  armed.value
    ? items.value.find((i) => i.key === pickedEl()?.dataset.key)
    : undefined
const stop = (e: Event) => {
  e.preventDefault()
  e.stopPropagation()
}

// Runs before the palette's own keys, on the field only, so Suite's picking rules hold.
function onKey(e: KeyboardEvent) {
  if (e.target !== mainInput()) return
  const list = items.value
  if (e.key === 'ArrowDown') {
    if (!list.length) return stop(e)
    if (!armed.value) {
      stop(e)
      armed.value = true
    } else if (pickedEl()?.dataset.key === list[list.length - 1].key) stop(e)
  } else if (e.key === 'ArrowUp') {
    if (!armed.value || !list.length) return stop(e)
    if (pickedEl()?.dataset.key === list[0].key) {
      stop(e)
      if (mode.value !== 'suggest') armed.value = false
    }
  } else if (e.key === 'Enter') {
    stop(e)
    const it = pickedItem()
    if (e.metaKey || e.ctrlKey) {
      if (it?.kind === 'result' || (!it && mode.value === 'results'))
        inNewTab(it)
    } else if (it) run(it)
    else if (mode.value === 'results' && queryKey.value && !searchUi.failed)
      commit()
  } else if (
    e.key === 'Backspace' &&
    (e.metaKey || e.ctrlKey) &&
    !input.value &&
    applied.value.length
  ) {
    e.preventDefault()
    applied.value = applied.value.slice(0, -1)
  }
}

// ---- Filters ------------------------------------------------------------------------------

const has = (op: Op) => applied.value.some((f) => f.op === op)

function addOperator(op: Op) {
  const v = input.value.trimEnd()
  input.value = `${v}${v ? ' ' : ''}${op}:`
  focusInput()
}
function addValue(op: Op, value: string) {
  applied.value = upsert(applied.value, normalizeFilter(op, value))
  focusInput()
}
const removeFilter = (f: Filter) => {
  applied.value = applied.value.filter((x) => x !== f)
  focusInput()
}
const invertible = (f: Filter) => f.op === 'has' || f.op === 'is'

function editFilter(f: Filter) {
  if (f.op === 'has')
    applied.value = upsert(applied.value, {
      op: 'has',
      value: f.value === 'attachment' ? 'no-attachment' : 'attachment',
    })
  else if (f.op === 'is')
    applied.value = upsert(applied.value, {
      op: 'is',
      value: f.value === 'unread' ? 'read' : 'unread',
    })
  else {
    applied.value = applied.value.filter((x) => x !== f)
    const v = input.value.trimEnd()
    input.value = `${v}${v ? ' ' : ''}${f.op}:${/\s/.test(f.value) ? `"${f.value}"` : f.value}`
  }
  focusInput()
}

const field = (op: Op) =>
  computed({
    get: () => applied.value.find((f) => f.op === op)?.value ?? '',
    set: (v: string) => (applied.value = setOp(applied.value, op, v)),
  })
const fIn = field('in')
const fSubject = field('subject')
const fFrom = field('from')
const fTo = field('to')
const fCc = field('cc')
const fBcc = field('bcc')
const fAfter = field('after')
const fBefore = field('before')
const fHas = field('has')
const fIs = field('is')

const lookIn = [
  { label: 'All folders', value: '' },
  ...FOLDER_OPTIONS.map((o) => ({ label: o.label, value: o.value })),
]
const attachmentOptions = [
  { label: 'All', value: '' },
  { label: 'With Attachments', value: 'attachment' },
  { label: 'Without Attachments', value: 'no-attachment' },
]
const readOptions = [
  { label: 'All', value: '' },
  { label: 'Read', value: 'read' },
  { label: 'Unread', value: 'unread' },
]

// ---- Result row helpers ----------------------------------------------------------------

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
function parts(text: string) {
  const words = asked.value.text.split(/\s+/).filter(Boolean)
  if (!words.length) return [{ t: text, m: false }]
  return text
    .split(new RegExp(`(${words.map(esc).join('|')})`, 'i'))
    .map((t, i) => ({ t, m: i % 2 === 1 }))
    .filter((p) => p.t)
}

// ---- Opening and closing ---------------------------------------------------------------

// Open with a query handed to it, with the committed search, or empty.
function load() {
  panel.value = false
  armed.value = false
  if (searchUi.preset !== null) {
    const p = parseQuery(searchUi.preset)
    input.value = p.text
    applied.value = p.filters
    searchUi.preset = null
  } else if (route.path.startsWith('/search')) {
    input.value = nav.query.value.text
    applied.value = nav.query.value.filters.map((f) => ({ ...f }))
  } else {
    input.value = ''
    applied.value = []
  }
  nextTick(() => (settled.value = queryKey.value))
  setTimeout(focusInput, 60)
}
watch(
  () => searchUi.open,
  (open) => open && load(),
  { immediate: true },
)
watch(
  () => searchUi.preset,
  (preset) => preset !== null && searchUi.open && load(),
)

function retry() {
  searchUi.failed = false
  searchUi.retry?.()
}
</script>

<template>
  <CommandPalette
    v-model:open="searchUi.open"
    v-model:query="input"
    :filterable="false"
    title="Search mail"
    :class="
      armed
        ? ''
        : '[&_[data-slot=command-palette-item][data-state=active]]:bg-transparent'
    "
    @select="onSelect"
    @keydown.capture="onKey"
  >
    <CommandPaletteInput :placeholder="placeholder">
      <template #suffix>
        <Button
          variant="ghost"
          size="sm"
          icon="lucide-sliders-horizontal"
          label="Filters"
          tooltip="Filters"
          :aria-pressed="panel"
          :class="panel ? '[button&]:bg-surface-gray-3' : ''"
          @click="panel = !panel"
        />
      </template>
    </CommandPaletteInput>

    <!-- Filter panel -->
    <div
      v-if="panel"
      class="grid shrink-0 grid-cols-2 gap-3 border-b border-outline-gray-1 px-4.5 py-3"
    >
      <FormControl
        v-model="fIn"
        type="select"
        label="Look In"
        :options="lookIn"
      />
      <FormControl v-model="fSubject" type="text" label="Subject" />
      <FormControl
        v-model="fFrom"
        type="text"
        label="From"
        placeholder="Name or email"
      />
      <FormControl
        v-model="fTo"
        type="text"
        label="To"
        placeholder="Name or email"
      />
      <FormControl
        v-model="fCc"
        type="text"
        label="Cc"
        placeholder="Name or email"
      />
      <FormControl
        v-model="fBcc"
        type="text"
        label="Bcc"
        placeholder="Name or email"
      />
      <DatePicker v-model="fAfter" label="From Date" />
      <DatePicker v-model="fBefore" label="To Date" />
      <FormControl
        v-model="fHas"
        type="select"
        label="Attachments"
        :options="attachmentOptions"
      />
      <FormControl
        v-model="fIs"
        type="select"
        label="Read Status"
        :options="readOptions"
      />
    </div>

    <!-- Applied filters, then quick adds -->
    <div
      v-else
      class="flex shrink-0 flex-wrap items-center gap-1.5 border-b border-outline-gray-1 px-4.5 pb-3 pt-2.5"
    >
      <Badge
        v-for="f in applied"
        :key="f.op"
        size="lg"
        variant="subtle"
        theme="gray"
        class="gap-0.5 [span&]:h-7 [span&]:rounded-4 [span&]:pl-2 [span&]:pr-1 [span&]:text-xs [span&]:text-ink-gray-8"
      >
        <Tooltip :text="invertible(f) ? 'Click to invert' : 'Click to edit'">
          <button
            type="button"
            class="max-w-48 truncate"
            @click="editFilter(f)"
          >
            {{ badgeLabel(f) }}
          </button>
        </Tooltip>
        <template #suffix>
          <Button
            variant="ghost"
            size="xs"
            icon="lucide-x"
            :label="`Remove ${badgeLabel(f)}`"
            @click="removeFilter(f)"
          />
        </template>
      </Badge>
      <Button
        v-if="!has('in')"
        variant="outline"
        size="sm"
        class="rounded-4"
        icon-left="lucide-plus"
        label="Folder"
        @click="addOperator('in')"
      />
      <Button
        v-if="!has('from')"
        variant="outline"
        size="sm"
        class="rounded-4"
        icon-left="lucide-plus"
        label="From"
        @click="addOperator('from')"
      />
      <Button
        v-if="!has('to')"
        variant="outline"
        size="sm"
        class="rounded-4"
        icon-left="lucide-plus"
        label="To"
        @click="addOperator('to')"
      />
      <Button
        v-if="!has('is')"
        variant="outline"
        size="sm"
        class="rounded-4"
        icon-left="lucide-plus"
        label="Unread"
        @click="addValue('is', 'unread')"
      />
      <Button
        v-if="!has('has')"
        variant="outline"
        size="sm"
        class="rounded-4"
        icon-left="lucide-plus"
        label="With attachments"
        @click="addValue('has', 'attachment')"
      />
      <Button
        v-if="applied.length"
        variant="ghost"
        size="sm"
        class="ml-auto"
        icon="lucide-x"
        label="Clear all filters"
        tooltip="Clear all filters"
        @click="((applied = []), focusInput())"
      />
    </div>

    <!-- Section headings: found messages, or recent searches with Clear -->
    <div
      v-if="mode === 'results' && items.length"
      class="shrink-0 px-4.5 pb-0.5 pt-3 text-xs-semibold text-ink-gray-5"
    >
      Messages
    </div>
    <div
      v-else-if="mode === 'idle' && recents.length"
      class="flex h-8 shrink-0 items-center justify-between px-4.5 pt-2"
    >
      <span class="text-xs-semibold text-ink-gray-5">Recent</span>
      <Button variant="ghost" size="sm" label="Clear" @click="clearRecents" />
    </div>

    <CommandPaletteList>
      <CommandPaletteGroup>
        <CommandPaletteItem
          v-for="it in items"
          :key="it.key"
          v-slot="{ active }"
          :value="it.key"
          :label="labelOf(it)"
          :data-key="it.key"
          class="[div&]:px-3 [&>[data-slot=command-palette-item-label]]:min-w-0 [&>[data-slot=command-palette-item-label]]:flex-1 [&>[data-slot=command-palette-item-label]]:font-normal"
          @pointermove="armed = true"
        >
          <!-- Suggestion -->
          <div
            v-if="it.kind === 'suggestion'"
            class="flex h-6 items-center gap-3"
          >
            <Avatar
              v-if="it.person"
              size="md"
              :label="displayName(it.person)"
            />
            <span
              v-else
              class="size-4 shrink-0 text-ink-gray-6"
              :class="it.icon"
              aria-hidden="true"
            />
            <span class="min-w-0 truncate text-base text-ink-gray-8">{{
              it.label
            }}</span>
            <span
              v-if="it.description"
              class="min-w-0 truncate text-sm text-ink-gray-5"
              >{{ it.description }}</span
            >
          </div>

          <!-- Result -->
          <div v-else-if="it.kind === 'result'" class="flex flex-col gap-0.5">
            <div class="flex items-center gap-2">
              <span
                class="min-w-0 flex-1 truncate text-base-semibold text-ink-gray-9"
              >
                <template v-for="(s, k) in parts(it.thread!.subject)" :key="k">
                  <mark
                    v-if="s.m"
                    class="rounded-[3px] bg-surface-amber-2 text-inherit"
                    >{{ s.t }}</mark
                  >
                  <template v-else>{{ s.t }}</template>
                </template>
              </span>
              <span
                v-if="attachmentCount(it.thread!)"
                class="flex shrink-0 items-center gap-0.5 text-xs text-ink-gray-5"
              >
                <span class="lucide-paperclip size-3" aria-hidden="true" />{{
                  attachmentCount(it.thread!)
                }}
              </span>
              <span class="shrink-0 text-xs text-ink-gray-5">{{
                shortDate(it.thread!)
              }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span class="min-w-0 flex-1 truncate text-sm text-ink-gray-6">{{
                interlocutors(it.thread!)
              }}</span>
              <Badge
                v-for="c in mailboxLabels(it.thread!)"
                :key="c"
                size="md"
                variant="subtle"
                theme="gray"
                :label="c"
                class="shrink-0 transition-colors [span&]:rounded-4"
                :class="active && armed ? '[span&]:bg-surface-gray-3' : ''"
              />
            </div>
          </div>

          <!-- See all -->
          <div
            v-else-if="it.kind === 'seeall'"
            class="flex h-6 items-center gap-3"
          >
            <span
              class="lucide-arrow-right size-4 shrink-0 text-ink-gray-6"
              aria-hidden="true"
            />
            <span class="min-w-0 truncate text-base text-ink-gray-8">{{
              seeAllLabel
            }}</span>
          </div>

          <!-- Recent -->
          <div v-else class="flex h-6 items-center gap-3">
            <span
              class="lucide-history size-4 shrink-0 text-ink-gray-6"
              aria-hidden="true"
            />
            <span class="min-w-0 flex-1 truncate text-base text-ink-gray-8">{{
              it.label
            }}</span>
            <Button
              variant="ghost"
              size="xs"
              icon="lucide-x"
              label="Remove from recent searches"
              tooltip="Remove from recent searches"
              @click.stop="forgetRecent(it.recent!)"
            />
          </div>
        </CommandPaletteItem>
      </CommandPaletteGroup>
    </CommandPaletteList>

    <!-- Nothing to list: a filter being typed, the search failed or is running, no matches, or no recents -->
    <CommandPaletteEmpty class="[div&]:p-0 [div&]:text-left">
      <p
        v-if="mode === 'suggest' && partial"
        class="px-3 py-8 text-center text-p-sm text-ink-gray-5"
      >
        {{ PROMPTS[partial.op] }}
      </p>
      <template v-else-if="mode === 'results'">
        <div
          v-if="searchUi.failed"
          class="flex flex-col items-center gap-3 px-6 py-10 text-center"
        >
          <div class="rounded-full bg-surface-gray-2 p-3 text-ink-gray-5">
            <span class="lucide-cloud-off size-6" aria-hidden="true" />
          </div>
          <p class="text-p-base-medium text-ink-gray-8">
            The search didn’t go through
          </p>
          <Button label="Try again" @click="retry" />
        </div>
        <div
          v-else-if="searching"
          class="flex items-center justify-center gap-2 px-6 py-10 text-p-sm text-ink-gray-5"
          role="status"
        >
          <Spinner class="size-4" /> Searching…
        </div>
        <SuiteSearchEmpty
          v-else
          :text="asked.text"
          :filtered="asked.filters.length > 0"
          @remove-filters="((applied = []), focusInput())"
        />
      </template>
      <SuiteSearchEmpty
        v-else-if="mode === 'idle'"
        text=""
        :filtered="false"
        idle
      />
    </CommandPaletteEmpty>

    <CommandPaletteFooter
      v-slot="{ active }"
      class="justify-between gap-3 text-xs [div&]:px-2.5"
    >
      <div class="flex items-center gap-3">
        <span class="flex items-center gap-1"
          ><KeyboardShortcut combo="ArrowDown" /><KeyboardShortcut
            combo="ArrowUp"
          />
          to navigate</span
        >
        <span class="flex items-center gap-1"
          ><KeyboardShortcut combo="Escape" /> to close</span
        >
      </div>
      <span v-if="hintFor(active)" class="flex items-center gap-1"
        ><KeyboardShortcut combo="Enter" /> {{ hintFor(active) }}</span
      >
    </CommandPaletteFooter>
  </CommandPalette>
</template>
