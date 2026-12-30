<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { Dialog, KeyboardShortcut, TextInput } from 'frappe-ui'
import { List, ListCell, ListRow } from 'frappe-ui/list'
import { useOpenTicket } from '../lib/openTicket'
import {
  list,
  slaOf,
  statusDot,
  teamViews,
  tickets,
  views,
} from '../lib/tickets'

// Search palette: find a ticket by subject, customer or id, or jump to a view.
// A bare Dialog with a TextInput and the List family, so the rows line up with
// the ticket list's own columns.
const open = defineModel('open', { type: Boolean, default: false })
const emit = defineEmits(['view'])
const ticketColumns = ['0.5rem', '3rem', 'minmax(0,1fr)', '6rem']
const viewColumns = ['1rem', 'minmax(0,1fr)']
const openTicket = useOpenTicket('search')

const query = ref('')
const active = ref(0)
const results = ref(null)

const allViews = [...views, ...teamViews]
const viewItems = (found) =>
  found.map((v) => ({
    kind: 'view',
    key: `view-${v.label}`,
    name: v.label,
    icon: v.icon,
  }))
const ticketItems = (found) =>
  found.map((ticket) => ({
    kind: 'ticket',
    key: `ticket-${ticket.id}`,
    ticket,
  }))

const sections = computed(() => {
  const q = query.value.trim().toLowerCase().replace(/^#/, '')
  let groups
  if (!q) {
    const recent = list.recent
      .map((id) => tickets.find((t) => t.id === id))
      .filter(Boolean)
    const found = (recent.length ? recent : tickets).slice(0, 5)
    groups = [
      { label: 'Recent', items: ticketItems(found) },
      { label: 'Views', items: viewItems(allViews) },
    ]
  } else {
    const found = tickets
      .filter(
        (t) =>
          t.subject.toLowerCase().includes(q) ||
          t.contact.name.toLowerCase().includes(q) ||
          t.contact.company.toLowerCase().includes(q) ||
          String(t.id).includes(q),
      )
      .slice(0, 8)
    groups = [
      { label: 'Tickets', items: ticketItems(found) },
      {
        label: 'Views',
        items: viewItems(
          allViews.filter((v) => v.label.toLowerCase().includes(q)),
        ),
      },
    ]
  }
  let index = 0
  return groups
    .filter((g) => g.items.length)
    .map((g) => ({
      ...g,
      items: g.items.map((item) => ({ ...item, index: index++ })),
    }))
})
const flat = computed(() => sections.value.flatMap((s) => s.items))

watch(open, (isOpen) => {
  if (!isOpen) return
  query.value = ''
  active.value = 0
})
watch(query, () => (active.value = 0))

function choose(item) {
  if (!item) return
  open.value = false
  if (item.kind === 'ticket') openTicket(item.ticket)
  else emit('view', item.name)
}
async function move(delta) {
  if (!flat.value.length) return
  active.value = (active.value + delta + flat.value.length) % flat.value.length
  await nextTick()
  results.value
    ?.querySelector('[data-active="true"]')
    ?.scrollIntoView({ block: 'nearest' })
}
</script>

<template>
  <Dialog v-model:open="open" size="lg" bare>
    <Dialog.Title as-child>
      <h2 class="sr-only">Search</h2>
    </Dialog.Title>

    <div
      class="flex flex-col"
      @keydown.down.prevent="move(1)"
      @keydown.up.prevent="move(-1)"
      @keydown.enter.prevent="choose(flat[active])"
    >
      <div class="p-2">
        <TextInput
          v-model="query"
          size="md"
          placeholder="Search tickets, customers and views"
          autofocus
        >
          <template #prefix>
            <span
              class="lucide-search size-4 text-ink-gray-5"
              aria-hidden="true"
            />
          </template>
        </TextInput>
      </div>

      <div ref="results" class="max-h-96 overflow-y-auto px-2 pb-2">
        <p
          v-if="!flat.length"
          class="px-3 py-8 text-center text-p-sm text-ink-gray-5"
        >
          No tickets or views match "{{ query.trim() }}"
        </p>
        <section v-for="section in sections" :key="section.label">
          <h3 class="px-3 pb-1 pt-2 text-sm text-ink-gray-5">
            {{ section.label }}
          </h3>
          <List
            :columns="
              section.items[0].kind === 'ticket' ? ticketColumns : viewColumns
            "
            class="list-gap-3"
          >
            <ListRow
              v-for="item in section.items"
              :key="item.key"
              class="h-9 rounded-4"
              :class="item.index === active && 'bg-surface-gray-2'"
              :data-active="item.index === active"
              @mouseenter="active = item.index"
              @click="choose(item)"
            >
              <template v-if="item.kind === 'ticket'">
                <ListCell>
                  <span
                    class="size-2 rounded-full"
                    :class="statusDot[item.ticket.status]"
                    role="img"
                    :aria-label="item.ticket.status"
                  />
                </ListCell>
                <ListCell>
                  <span class="text-sm tabular-nums text-ink-gray-4"
                    >#{{ item.ticket.id }}</span
                  >
                </ListCell>
                <ListCell>
                  <span class="truncate text-base text-ink-gray-8">{{
                    item.ticket.subject
                  }}</span>
                </ListCell>
                <ListCell class="justify-end">
                  <span class="text-sm tabular-nums text-ink-gray-5">{{
                    slaOf(item.ticket)?.label
                  }}</span>
                </ListCell>
              </template>
              <template v-else>
                <ListCell>
                  <span
                    class="size-4 text-ink-gray-6"
                    :class="item.icon"
                    aria-hidden="true"
                  />
                </ListCell>
                <ListCell>
                  <span class="truncate text-base text-ink-gray-8">{{
                    item.name
                  }}</span>
                </ListCell>
              </template>
            </ListRow>
          </List>
        </section>
      </div>

      <div
        class="flex items-center gap-4 border-t border-outline-elevation-2 px-4 py-2 text-p-xs text-ink-gray-5"
      >
        <span class="flex items-center gap-1.5">
          <KeyboardShortcut combo="ArrowUp" bg />
          <KeyboardShortcut combo="ArrowDown" bg />
          Navigate
        </span>
        <span class="flex items-center gap-1.5">
          <KeyboardShortcut combo="Enter" bg />
          Open
        </span>
        <span class="ml-auto flex items-center gap-1.5">
          <KeyboardShortcut combo="Escape" bg />
          Close
        </span>
      </div>
    </div>
  </Dialog>
</template>
