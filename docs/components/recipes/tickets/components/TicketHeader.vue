<script setup>
import { computed, ref } from 'vue'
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
  list,
  navIds,
  removeTicket,
  setStatus,
  statusDot,
  statusIcon,
  statuses,
  ticketById,
  tickets,
} from '../lib/tickets'
import TicketMergeDialog from './TicketMergeDialog.vue'

// The header every layout of the ticket page shares: where you are, the way to
// the neighbouring tickets, the status and the ticket-level actions.
// The subject is the trail's last crumb; the page carries no title of its own.
const props = defineProps({ ticket: { type: Object, required: true } })
const router = useRouter()
const mergeOpen = ref(false)

// Prev/next walk the list you came from, in its order and with its filters. A
// ticket the list doesn't show (opened from a link) falls back to every ticket.
const ids = computed(() =>
  navIds.value.includes(props.ticket.id)
    ? navIds.value
    : tickets.map((t) => t.id),
)
const index = computed(() => ids.value.indexOf(props.ticket.id))
const previous = computed(() => ticketById(ids.value[index.value - 1]))
const next = computed(() => ticketById(ids.value[index.value + 1]))

// Where you came from sets the trail: from a row it is Tickets, the view, then
// the id; from search or a link there is no view crumb. Each crumb opens its
// list with the filters and remembered row it had, as Esc does. On a phone the
// first crumb goes, so the id is never clipped.
const narrow = useMediaQuery('(max-width: 639px)')
function showList(view) {
  if (view) list.view = view
  list.keyboard = true
}
const crumbs = computed(() => {
  const trail = []
  if (!narrow.value)
    trail.push({ label: 'Tickets', route: '/', onClick: () => showList() })
  if (list.origin === 'list')
    trail.push({
      label: list.view,
      route: '/',
      onClick: () => showList(list.view),
    })
  const { id, subject } = props.ticket
  trail.push({ label: `#${id} · ${subject}` })
  return trail
})

const goToList = () => router.push('/')
function backToList() {
  showList(list.origin === 'list' ? list.view : undefined)
  goToList()
}
const goTo = (ticket) => {
  if (!ticket) return
  ticket.unread = false
  list.active = String(ticket.id)
  router.push(`/tickets/${ticket.id}`)
}

useKeyboardShortcut({
  combo: 'J',
  description: 'Next ticket',
  group: 'Ticket',
  handler: () => goTo(next.value),
})
useKeyboardShortcut({
  combo: 'K',
  description: 'Previous ticket',
  group: 'Ticket',
  handler: () => goTo(previous.value),
})
useKeyboardShortcut({
  combo: 'Escape',
  description: 'Back to the list',
  group: 'Ticket',
  preventDefault: false,
  handler: () => {
    // Esc closes an open menu, picker or dialog first.
    if (
      document.querySelector('[role="menu"], [role="listbox"], [role="dialog"]')
    )
      return
    list.keyboard = true
    goToList()
  },
})

const statusOptions = computed(() =>
  statuses.map((status) => ({
    label: status,
    icon: statusIcon[status],
    selected: props.ticket.status === status,
    onClick: () => setStatus(props.ticket, status),
  })),
)

function confirmDelete() {
  const { id } = props.ticket
  dialog.danger({
    title: `Delete ticket #${id}?`,
    message:
      "It's removed for everyone, with its whole conversation. This can't be undone.",
    confirmLabel: 'Delete ticket',
    onConfirm: () => {
      goToList()
      removeTicket(id)
      toast.success('Ticket deleted')
    },
  })
}

const menu = [
  {
    label: 'Merge ticket',
    icon: 'lucide-git-merge',
    onClick: () => (mergeOpen.value = true),
  },
  {
    label: 'Delete ticket',
    icon: 'lucide-trash-2',
    theme: 'red',
    onClick: confirmDelete,
  },
]
</script>

<template>
  <!-- On a phone: back to the list it came from, the id, the status and the
       menu. Previous and next are desktop-only, like J and K. -->
  <PageHeader v-if="narrow">
    <div class="flex min-w-0 flex-1 items-center gap-1">
      <Button
        variant="ghost"
        size="lg"
        class="-ml-2 shrink-0"
        icon="lucide-arrow-left"
        aria-label="Back to tickets"
        @click="backToList"
      />
      <span class="truncate text-base-medium tabular-nums text-ink-gray-8"
        >#{{ ticket.id }}</span
      >
    </div>
    <div class="flex shrink-0 items-center gap-1">
      <Dropdown :options="statusOptions" align="end">
        <Button
          size="lg"
          variant="subtle"
          :label="ticket.status"
          icon-right="lucide-chevron-down"
          :aria-label="`Status: ${ticket.status}`"
        >
          <template #prefix>
            <span
              class="size-2 rounded-full"
              :class="statusDot[ticket.status]"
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
          class="max-sm:hidden"
          icon="lucide-chevron-up"
          aria-label="Previous ticket"
          :disabled="!previous"
          @click="goTo(previous)"
        />
        <template #content>
          <span class="flex items-center gap-2">
            Previous ticket
            <KeyboardShortcut combo="K" />
          </span>
        </template>
      </Tooltip>
      <Tooltip>
        <Button
          variant="ghost"
          class="max-sm:hidden"
          icon="lucide-chevron-down"
          aria-label="Next ticket"
          :disabled="!next"
          @click="goTo(next)"
        />
        <template #content>
          <span class="flex items-center gap-2">
            Next ticket
            <KeyboardShortcut combo="J" />
          </span>
        </template>
      </Tooltip>
      <Dropdown :options="statusOptions" align="end">
        <Button
          variant="subtle"
          :label="ticket.status"
          icon-right="lucide-chevron-down"
          :aria-label="`Status: ${ticket.status}`"
        >
          <template #prefix>
            <span
              class="size-2 rounded-full"
              :class="statusDot[ticket.status]"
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
  <TicketMergeDialog v-model:open="mergeOpen" :ticket="ticket" />
</template>
