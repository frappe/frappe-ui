<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Breadcrumbs,
  Button,
  PageHeader,
  PageHeaderMobile,
  Skeleton,
  useKeyboardShortcut,
} from 'frappe-ui'
import { usePhone } from '../../shell/phone'
import { useOpenTicket } from '../lib/openTicket'
import { emptyKind, list, navIds, shown, ticketById } from '../lib/tickets'
import TicketListEmpty from './TicketListEmpty.vue'
import TicketNewDialog from './TicketNewDialog.vue'
import TicketRows from './TicketRows.vue'
import TicketSelectionBar from './TicketSelectionBar.vue'
import TicketToolbar from './TicketToolbar.vue'

// Everything around the table: the header, the toolbar, the empty states, the
// count, the selection bar, the New ticket dialog and the keyboard.
const props = defineProps({ loading: Boolean })
// On a phone the header is the view's name with the views button and New ticket as an icon.
const phone = usePhone()
defineEmits(['views'])
const newOpen = ref(false)
const open = useOpenTicket()

// J and K move the active row, Enter opens it, X selects it. They stand down
// while a menu or dialog is open, and Enter leaves a focused button alone.
const overlayOpen = () =>
  !!document.querySelector('[role="dialog"], [role="menu"], [role="listbox"]')
const onControl = () =>
  !!document.activeElement?.matches(
    'button, a, input, textarea, select, [role="checkbox"]',
  )

function move(step) {
  if (overlayOpen() || props.loading) return
  const ids = navIds.value
  if (!ids.length) return
  list.keyboard = true
  const i = ids.indexOf(Number(list.active))
  list.active = String(
    i === -1 ? ids[0] : ids[Math.min(Math.max(i + step, 0), ids.length - 1)],
  )
}
useKeyboardShortcut({
  combo: 'J',
  description: 'Next ticket',
  group: 'Ticket list',
  handler: () => move(1),
})
useKeyboardShortcut({
  combo: 'K',
  description: 'Previous ticket',
  group: 'Ticket list',
  handler: () => move(-1),
})
useKeyboardShortcut({
  combo: 'Enter',
  description: 'Open ticket',
  group: 'Ticket list',
  preventDefault: false,
  handler: () => {
    if (overlayOpen() || onControl() || !list.active) return
    const ticket = ticketById(Number(list.active))
    if (ticket) open(ticket)
  },
})
useKeyboardShortcut({
  combo: 'X',
  description: 'Select ticket',
  group: 'Ticket list',
  handler: () => {
    if (overlayOpen() || !list.active) return
    list.keyboard = true
    list.selection = list.selection.includes(list.active)
      ? list.selection.filter((v) => v !== list.active)
      : [...list.selection, list.active]
  },
})
useKeyboardShortcut({
  combo: 'Escape',
  description: 'Clear selection',
  group: 'Ticket list',
  preventDefault: false,
  handler: () => {
    if (!overlayOpen()) list.selection = []
  },
})

// Keep the active row in view as it moves.
watch(
  () => list.active,
  async (id) => {
    await nextTick()
    document
      .querySelector(`[data-ticket="${id}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  },
)

// The active fill belongs to the keyboard: a click anywhere, or the mouse
// moving, hands the rows back to plain hover. J/K bring it back.
const release = () => (list.keyboard = false)
const onPointerMove = (e) => {
  if (e.movementX || e.movementY) release()
}
onMounted(() => {
  window.addEventListener('pointerdown', release, true)
  window.addEventListener('pointermove', onPointerMove, true)
  // Back from a ticket: bring the remembered row into view.
  nextTick(() =>
    document
      .querySelector(`[data-ticket="${list.active}"]`)
      ?.scrollIntoView({ block: 'nearest' }),
  )
})
onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', release, true)
  window.removeEventListener('pointermove', onPointerMove, true)
})

// A filter that hides a selected row also drops it from the selection, so the
// count in the bar never includes tickets you can't see.
watch(
  () => navIds.value.join(),
  () => {
    const visible = new Set(navIds.value.map(String))
    const kept = list.selection.filter((v) => visible.has(v))
    if (kept.length !== list.selection.length) list.selection = kept
  },
)
</script>

<template>
  <PageHeaderMobile v-if="phone && !list.selection.length" :title="list.view">
    <template #prefix>
      <Button
        variant="ghost"
        icon="lucide-panel-left"
        label="Views"
        @click="$emit('views')"
      />
    </template>
    <template #suffix>
      <Button
        variant="ghost"
        icon="lucide-square-pen"
        label="New ticket"
        @click="newOpen = true"
      />
    </template>
  </PageHeaderMobile>
  <PageHeader v-else-if="!phone">
    <Breadcrumbs :items="[{ label: list.view }]" />
    <div class="flex items-center gap-2">
      <Button
        variant="solid"
        theme="gray"
        icon-left="lucide-plus"
        label="New ticket"
        @click="newOpen = true"
      />
    </div>
  </PageHeader>

  <div class="w-full px-3 pb-24 sm:px-5">
    <TicketToolbar />
    <div class="mt-4">
      <div v-if="loading" class="space-y-3 px-3" aria-busy="true">
        <div v-for="n in 8" :key="n" class="flex items-center gap-4 py-2">
          <Skeleton class="h-4 w-4" />
          <div class="min-w-0 flex-1 space-y-2">
            <Skeleton class="h-4 w-2/3" />
            <Skeleton class="h-3 w-1/3" />
          </div>
          <Skeleton class="h-5 w-20" />
        </div>
      </div>
      <TicketListEmpty
        v-else-if="emptyKind"
        :kind="emptyKind"
        @new="newOpen = true"
      />
      <template v-else>
        <TicketRows :rows="shown" />
      </template>
    </div>
  </div>

  <TicketSelectionBar />
  <TicketNewDialog v-model:open="newOpen" />
</template>
