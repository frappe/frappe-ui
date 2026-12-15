<script setup>
import { computed } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { useRouter } from 'vue-router'
import {
  Breadcrumbs,
  Button,
  dialog,
  Dropdown,
  KeyboardShortcut,
  PageHeader,
  toast,
  Tooltip,
  useKeyboardShortcut,
} from 'frappe-ui'
import {
  dealById,
  deals,
  list,
  navIds,
  removeDeal,
  setStatus,
  statusDot,
  statusIcon,
  statuses,
} from '../lib/deals'

// The header of the deal page: where you are, the way to the neighbouring
// deals, the status and the deal-level actions. The organization is the trail's
// last crumb; the page carries no title of its own.
const props = defineProps({ deal: { type: Object, required: true } })
const router = useRouter()

// Prev/next walk the board or the list you came from, in its order. A deal it
// doesn't show (opened from a link) falls back to every deal.
const ids = computed(() =>
  navIds.value.includes(props.deal.id) ? navIds.value : deals.map((d) => d.id),
)
const index = computed(() => ids.value.indexOf(props.deal.id))
const previous = computed(() => dealById(ids.value[index.value - 1]))
const next = computed(() => dealById(ids.value[index.value + 1]))

// Where you came from sets the trail: from a card or a row it is Deals, Board or
// List, then the organization; from a link there is no view crumb. On a phone
// the first crumb goes, so the name is never clipped.
const narrow = useMediaQuery('(max-width: 639px)')
const showList = (view) => {
  if (view) list.view = view
}
const crumbs = computed(() => {
  const trail = []
  if (!narrow.value)
    trail.push({ label: 'Deals', route: '/', onClick: () => showList() })
  if (list.origin)
    trail.push({
      label: list.origin,
      route: '/',
      onClick: () => showList(list.origin),
    })
  trail.push({ label: props.deal.org })
  return trail
})

const goToList = () => router.push('/')
function backToList() {
  showList(list.origin)
  goToList()
}
const goTo = (deal) => {
  if (deal) router.push(`/deals/${deal.id}`)
}

useKeyboardShortcut({
  combo: 'J',
  description: 'Next deal',
  group: 'Deal',
  handler: () => goTo(next.value),
})
useKeyboardShortcut({
  combo: 'K',
  description: 'Previous deal',
  group: 'Deal',
  handler: () => goTo(previous.value),
})
useKeyboardShortcut({
  combo: 'Escape',
  description: 'Back to the pipeline',
  group: 'Deal',
  preventDefault: false,
  handler: () => {
    // Esc closes an open menu, picker or dialog first.
    if (
      document.querySelector('[role="menu"], [role="listbox"], [role="dialog"]')
    )
      return
    showList(list.origin)
    goToList()
  },
})

const statusOptions = computed(() =>
  statuses.map((status) => ({
    label: status,
    icon: statusIcon[status],
    selected: props.deal.status === status,
    onClick: () => setStatus(props.deal, status),
  })),
)

function confirmDelete() {
  const { id, org } = props.deal
  dialog.danger({
    title: 'Delete this deal?',
    message: `${org} is removed for everyone, with its emails, comments, tasks and notes. This can't be undone.`,
    confirmLabel: 'Delete deal',
    onConfirm: () => {
      showList(list.origin)
      goToList()
      removeDeal(id)
      toast.success('Deal deleted')
    },
  })
}

const menu = [
  {
    label: 'Copy link',
    icon: 'lucide-link',
    onClick: async () => {
      try {
        await navigator.clipboard.writeText(window.location.href)
      } catch {}
      toast.success('Link copied')
    },
  },
  {
    label: 'Delete deal',
    icon: 'lucide-trash-2',
    theme: 'red',
    onClick: confirmDelete,
  },
]
</script>

<template>
  <!-- On a phone: back to where it came from, the deal's number, the status and
       the menu. Previous and next are desktop-only, like J and K. -->
  <PageHeader v-if="narrow">
    <div class="flex min-w-0 flex-1 items-center gap-1">
      <Button
        variant="ghost"
        size="lg"
        class="-ml-2 shrink-0"
        icon="lucide-arrow-left"
        aria-label="Back to deals"
        @click="backToList"
      />
      <span class="truncate text-base-medium tabular-nums text-ink-gray-8"
        >Deal {{ deal.id }}</span
      >
    </div>
    <div class="flex shrink-0 items-center gap-1">
      <Dropdown :options="statusOptions" align="end">
        <Button
          size="lg"
          variant="subtle"
          :label="deal.status"
          icon-right="lucide-chevron-down"
          :aria-label="`Status: ${deal.status}`"
        >
          <template #prefix>
            <span
              class="size-2 rounded-full"
              :class="statusDot[deal.status]"
              aria-hidden="true"
            />
          </template>
        </Button>
      </Dropdown>
      <Dropdown :options="menu" align="end">
        <Button
          size="lg"
          class="-mr-2"
          variant="ghost"
          icon="lucide-ellipsis"
          aria-label="More actions"
        />
      </Dropdown>
    </div>
  </PageHeader>
  <PageHeader v-else>
    <div class="min-w-0 flex-1">
      <Breadcrumbs :items="crumbs" />
    </div>
    <div class="flex shrink-0 items-center gap-1">
      <Tooltip>
        <Button
          variant="ghost"
          icon="lucide-chevron-up"
          aria-label="Previous deal"
          :disabled="!previous"
          @click="goTo(previous)"
        />
        <template #content>
          <span class="flex items-center gap-2">
            Previous deal
            <KeyboardShortcut combo="K" />
          </span>
        </template>
      </Tooltip>
      <Tooltip>
        <Button
          variant="ghost"
          icon="lucide-chevron-down"
          aria-label="Next deal"
          :disabled="!next"
          @click="goTo(next)"
        />
        <template #content>
          <span class="flex items-center gap-2">
            Next deal
            <KeyboardShortcut combo="J" />
          </span>
        </template>
      </Tooltip>
      <Dropdown :options="statusOptions" align="end">
        <Button
          variant="subtle"
          :label="deal.status"
          icon-right="lucide-chevron-down"
          :aria-label="`Status: ${deal.status}`"
        >
          <template #prefix>
            <span
              class="size-2 rounded-full"
              :class="statusDot[deal.status]"
              aria-hidden="true"
            />
          </template>
        </Button>
      </Dropdown>
      <Dropdown :options="menu" align="end">
        <Button
          variant="ghost"
          icon="lucide-ellipsis"
          aria-label="More actions"
        />
      </Dropdown>
    </div>
  </PageHeader>
</template>
