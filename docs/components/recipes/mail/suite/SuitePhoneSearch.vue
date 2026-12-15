<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { watchDebounced } from '@vueuse/core'
import { useRoute, useRouter } from 'vue-router'
import dayjs from 'dayjs'
import { Badge, Button, Dropdown, FormControl, PageHeader } from 'frappe-ui'
import SuiteSearchPersonSheet from './SuiteSearchPersonSheet.vue'
import SuiteSearchDateSheet from './SuiteSearchDateSheet.vue'
import {
  FOLDER_OPTIONS,
  chipLabel,
  setOp,
  useSearchNav,
  type Op,
} from './search'

// Phone: the search page's top. A live field, then one row of chips that scrolls.
const router = useRouter()
const nav = useSearchNav()
const query = nav.query

const route = useRoute()
const onSearch = () => route.path.startsWith('/search')

const text = ref(query.value.text)
watch(
  () => query.value.text,
  (t) => onSearch() && t !== text.value && (text.value = t),
)
// Typing updates the results after a short pause, once you're still on this page.
watchDebounced(
  text,
  (t) =>
    onSearch() && t !== query.value.text && nav.replace(t, query.value.filters),
  { debounce: 300 },
)

const filters = computed(() => query.value.filters)
const get = (op: Op) => filters.value.find((f) => f.op === op)?.value ?? ''
const set = (op: Op, value: string) =>
  nav.replace(text.value, setOp(filters.value, op, value))
const toggle = (op: Op, value: string) =>
  set(op, get(op) === value ? '' : value)
const tone = (on: boolean) => (on ? '[button&]:bg-surface-gray-3' : '')

// Folder
const folderLabel = computed(
  () =>
    FOLDER_OPTIONS.find((o) => o.value === get('in'))?.label ?? 'Any folder',
)
const folderOptions = computed(() => [
  { label: 'Any folder', onClick: () => set('in', '') },
  ...FOLDER_OPTIONS.map((o) => ({
    label: o.label,
    icon: o.icon,
    onClick: () => set('in', o.value),
  })),
])

// People
const personOp = ref<'from' | 'to'>('from')
const personOpen = ref(false)
function pickPerson(op: 'from' | 'to') {
  personOp.value = op
  personOpen.value = true
}
const short = (email: string) =>
  email.length > 14 ? `${email.slice(0, 13)}…` : email

// Date
const fmt = (d: string) => dayjs(d).format('MMM D')
const back = (n: number, unit: 'day' | 'month' | 'year') =>
  dayjs().subtract(n, unit).format('YYYY-MM-DD')
const PRESETS = [
  { label: 'Older than a week', value: () => back(7, 'day') },
  { label: 'Older than a month', value: () => back(1, 'month') },
  { label: 'Older than a year', value: () => back(1, 'year') },
]
const dateOpen = ref(false)
const dateLabel = computed(() => {
  const a = get('after')
  const b = get('before')
  if (a && b) return `${fmt(a)} – ${fmt(b)}`
  if (b)
    return PRESETS.find((p) => p.value() === b)?.label ?? `Before ${fmt(b)}`
  if (a) return `After ${fmt(a)}`
  return 'Any time'
})
const dateOn = computed(() => !!get('after') || !!get('before'))
const dateOptions = computed(() => [
  {
    label: 'Any time',
    onClick: () =>
      nav.replace(
        text.value,
        setOp(setOp(filters.value, 'after', ''), 'before', ''),
      ),
  },
  ...PRESETS.map((p) => ({
    label: p.label,
    onClick: () =>
      nav.replace(
        text.value,
        setOp(setOp(filters.value, 'after', ''), 'before', p.value()),
      ),
  })),
  { label: 'Custom range', onClick: () => (dateOpen.value = true) },
])
const applyRange = (r: { after: string; before: string }) =>
  nav.replace(
    text.value,
    setOp(setOp(filters.value, 'after', r.after), 'before', r.before),
  )

// Filters without a chip of their own
const extras = computed(() =>
  filters.value.filter((f) => ['cc', 'bcc', 'with', 'subject'].includes(f.op)),
)
</script>

<template>
  <header class="shrink-0 border-b border-outline-gray-1">
    <PageHeader class="[header&]:border-b-0">
      <div class="flex w-full items-center gap-1">
        <Button
          variant="ghost"
          icon="lucide-arrow-left"
          label="Back to mail"
          @click="router.push('/')"
        />
        <FormControl
          v-model="text"
          type="text"
          placeholder="Search"
          autocomplete="off"
          autofocus
          class="min-w-0 flex-1"
        >
          <template #prefix>
            <span
              class="lucide-search size-4 text-ink-gray-5"
              aria-hidden="true"
            />
          </template>
          <template #suffix>
            <Button
              v-if="text"
              variant="ghost"
              size="xs"
              icon="lucide-x"
              label="Clear search"
              @click="text = ''"
            />
          </template>
        </FormControl>
      </div>
    </PageHeader>

    <div class="flex items-center gap-2 overflow-x-auto px-3 pb-2 pt-1">
      <Dropdown :options="folderOptions">
        <Button
          class="shrink-0 rounded-4"
          :class="tone(!!get('in'))"
          :variant="get('in') ? 'subtle' : 'outline'"
          :label="folderLabel"
          icon-right="lucide-chevron-down"
        />
      </Dropdown>
      <Button
        class="shrink-0 rounded-4"
        :class="tone(!!get('from'))"
        :variant="get('from') ? 'subtle' : 'outline'"
        :label="get('from') ? `From: ${short(get('from'))}` : 'From'"
        @click="pickPerson('from')"
      />
      <Button
        class="shrink-0 rounded-4"
        :class="tone(!!get('to'))"
        :variant="get('to') ? 'subtle' : 'outline'"
        :label="get('to') ? `To: ${short(get('to'))}` : 'To'"
        @click="pickPerson('to')"
      />
      <Dropdown :options="dateOptions">
        <Button
          class="shrink-0 rounded-4"
          :class="tone(dateOn)"
          :variant="dateOn ? 'subtle' : 'outline'"
          :label="dateLabel"
          icon-right="lucide-chevron-down"
        />
      </Dropdown>
      <Button
        class="shrink-0 rounded-4"
        :class="tone(get('is') === 'unread')"
        :variant="get('is') === 'unread' ? 'subtle' : 'outline'"
        label="Unread"
        @click="toggle('is', 'unread')"
      />
      <Button
        class="shrink-0 rounded-4"
        :class="tone(get('has') === 'attachment')"
        :variant="get('has') === 'attachment' ? 'subtle' : 'outline'"
        label="Has attachments"
        @click="toggle('has', 'attachment')"
      />
      <Badge
        v-for="f in extras"
        :key="f.op"
        size="lg"
        variant="subtle"
        theme="gray"
        class="shrink-0 gap-0.5 [span&]:h-7 [span&]:rounded-4 [span&]:pl-2 [span&]:pr-1 [span&]:text-xs [span&]:text-ink-gray-8"
      >
        {{ chipLabel(f) }}
        <template #suffix>
          <Button
            variant="ghost"
            size="xs"
            icon="lucide-x"
            :label="`Remove ${chipLabel(f)}`"
            @click="set(f.op, '')"
          />
        </template>
      </Badge>
    </div>

    <SuiteSearchPersonSheet
      v-model:open="personOpen"
      :op="personOp"
      :current="get(personOp)"
      @select="(v) => set(personOp, v)"
    />
    <SuiteSearchDateSheet
      v-model:open="dateOpen"
      :after="get('after')"
      :before="get('before')"
      @apply="applyRange"
    />
  </header>
</template>
