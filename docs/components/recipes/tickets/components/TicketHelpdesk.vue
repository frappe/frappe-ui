<script setup>
import { computed, ref } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { ScrollArea, TabList, Tabs, TabTrigger } from 'frappe-ui'
import TicketHeader from './TicketHeader.vue'
import TicketHelpdeskComposer from './TicketHelpdeskComposer.vue'
import TicketHelpdeskTimeline from './TicketHelpdeskTimeline.vue'
import TicketSidePanel from './TicketSidePanel.vue'
import TicketStatusMenu from './TicketStatusMenu.vue'

// The ticket page: tabs over the main area, the conversation in a 720px column,
// a flat side panel on the right and Helpdesk's composer under the conversation.
// The subject lives in the header's breadcrumb, and the contact, email and
// channel in the side panel.
//
// On a phone (under `sm`) it is built for the hand, not squeezed: one tab row
// of Activity / Emails / Comments / Details, where Details is the whole side
// panel; the subject and who it is from at the top of the scroll; and the
// composer as a full-screen sheet.
defineProps({ ticket: { type: Object, required: true } })

const narrow = useMediaQuery('(max-width: 639px)')
const filter = ref('all')
const filters = computed(() => [
  { label: 'Activity', value: 'all', icon: 'lucide-activity' },
  { label: 'Emails', value: 'email', icon: 'lucide-mail' },
  { label: 'Comments', value: 'comment', icon: 'lucide-message-circle' },
  ...(narrow.value
    ? [{ label: 'Details', value: 'details', icon: 'lucide-file-text' }]
    : []),
])
const showDetails = computed(() => narrow.value && filter.value === 'details')
</script>

<template>
  <div class="flex min-h-0 min-w-0 flex-1 flex-col">
    <TicketHeader :ticket="ticket" />

    <div class="flex min-h-0 flex-1">
      <div class="relative flex min-h-0 min-w-0 flex-1 flex-col">
        <!-- The bar sits outside the scroll area, on the page's surface, with
             Tabs' own height and look: the rail is the list's bottom border and
             the active indicator sits on it. The list is padded to match the
             content's px-3 sm:px-5; the rail still runs edge to edge. -->
        <Tabs
          v-model="filter"
          class="relative z-10 shrink-0 bg-surface-base max-sm:border-b max-sm:border-outline-gray-1"
        >
          <TabList
            size="md"
            class="h-12 items-center px-3 max-sm:overflow-x-auto max-sm:[scrollbar-width:none] sm:px-5 max-sm:-mb-px max-sm:pb-px max-sm:[div&]:border-b-0 max-sm:[&_[data-slot=tab-indicator]]:translate-y-0"
          >
            <TabTrigger
              v-for="tab in filters"
              :key="tab.value"
              :value="tab.value"
              :label="tab.label"
            >
              <template #prefix="{ active }">
                <span
                  :class="[
                    tab.icon,
                    'size-4',
                    active ? 'text-ink-gray-8' : 'text-ink-gray-5',
                  ]"
                  aria-hidden="true"
                />
              </template>
            </TabTrigger>
          </TabList>
        </Tabs>

        <TicketSidePanel
          v-if="showDetails"
          :ticket="ticket"
          class="min-h-0 flex-1"
        />
        <template v-else>
          <ScrollArea class="min-h-0 flex-1">
            <div class="mx-auto w-full max-w-[720px] px-3 pb-6 pt-4 sm:px-5">
              <!-- Phone only: the subject, then who it is from. -->
              <div class="pb-2 pt-2 sm:hidden">
                <h1 class="line-clamp-3 text-lg-semibold text-ink-gray-9">
                  {{ ticket.subject }}
                </h1>
                <p class="mt-1 text-p-sm text-ink-gray-5">
                  {{ ticket.contact.name }} · {{ ticket.contact.company }} · via
                  {{ ticket.via }}
                </p>
                <div class="mt-3"><TicketStatusMenu :ticket="ticket" /></div>
              </div>
              <TicketHelpdeskTimeline :ticket="ticket" :filter="filter" />
            </div>
          </ScrollArea>
          <TicketHelpdeskComposer :ticket="ticket" />
        </template>
      </div>

      <aside
        class="min-h-0 w-[22rem] shrink-0 border-s border-outline-gray-1 bg-surface-base max-sm:hidden"
      >
        <TicketSidePanel :ticket="ticket" />
      </aside>
    </div>
  </div>
</template>
