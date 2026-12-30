<script setup>
import { computed, ref } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import {
  Button,
  ScrollArea,
  TabList,
  Tabs,
  TabTrigger,
  Tooltip,
} from 'frappe-ui'
import { money, owners } from '../lib/deals'
import DealComposer from './DealComposer.vue'
import DealHeader from './DealHeader.vue'
import DealNotes from './DealNotes.vue'
import DealSidePanel from './DealSidePanel.vue'
import DealStatusMenu from './DealStatusMenu.vue'
import DealTasks from './DealTasks.vue'
import DealTimeline from './DealTimeline.vue'

// The deal page: tabs over the main area, the history in a 720px column, a flat
// side panel on the right and the composer under the history. The organization
// lives in the header's breadcrumb, and the contacts and fields in the side
// panel.
//
// On a phone (under `sm`) it is built for the hand, not squeezed: one tab row of
// Activity / Emails / Comments / Tasks / Notes / Details, where Details is the
// whole side panel; the organization and the deal at the top of the scroll; and
// the composer as a full-screen sheet.
const props = defineProps({ deal: { type: Object, required: true } })

const narrow = useMediaQuery('(max-width: 639px)')
const filter = ref('all')
const count = (type) =>
  props.deal.timeline.filter((e) => e.type === type).length
const tabs = computed(() => [
  { label: 'Activity', value: 'all', icon: 'lucide-activity' },
  {
    label: 'Emails',
    value: 'email',
    icon: 'lucide-mail',
    count: count('email'),
  },
  {
    label: 'Comments',
    value: 'comment',
    icon: 'lucide-message-circle',
    count: count('comment'),
  },
  {
    label: 'Tasks',
    value: 'task',
    icon: 'lucide-square-check',
    count: props.deal.tasks.length,
  },
  {
    label: 'Notes',
    value: 'note',
    icon: 'lucide-notebook-pen',
    count: props.deal.notes.length,
  },
  ...(narrow.value
    ? [{ label: 'Details', value: 'details', icon: 'lucide-file-text' }]
    : []),
])
// The active tab's add action, at the right end of the tab bar. Activity has
// none: the composer pills already cover it.
const composer = ref(null)
const taskTick = ref(0)
const noteTick = ref(0)
const addActions = {
  email: { label: 'New email', run: () => composer.value?.open('email') },
  comment: { label: 'New comment', run: () => composer.value?.open('comment') },
  task: { label: 'New task', run: () => taskTick.value++ },
  note: { label: 'New note', run: () => noteTick.value++ },
}
const addAction = computed(() => addActions[filter.value])
const showDetails = computed(() => narrow.value && filter.value === 'details')
const talks = computed(() => ['all', 'email', 'comment'].includes(filter.value))
</script>

<template>
  <div class="flex min-h-0 min-w-0 flex-1 flex-col">
    <DealHeader :deal="deal" />

    <div class="flex min-h-0 flex-1">
      <div class="relative flex min-h-0 min-w-0 flex-1 flex-col">
        <!-- The bar sits outside the scroll area, on the page's surface, with
             Tabs' own height and look: the rail is the list's bottom border and
             the active indicator sits on it. The list is padded to match the
             content's px-3 sm:px-5; the rail still runs edge to edge. On a
             phone the six tabs scroll sideways. -->
        <Tabs
          v-model="filter"
          class="relative z-10 shrink-0 bg-surface-base max-sm:border-b max-sm:border-outline-gray-1"
        >
          <TabList
            size="md"
            class="h-12 items-center px-3 max-sm:overflow-x-auto max-sm:pe-16 max-sm:[scrollbar-width:none] sm:px-5 max-sm:-mb-px max-sm:pb-px max-sm:[div&]:border-b-0 max-sm:[&_[data-slot=tab-indicator]]:translate-y-0"
          >
            <TabTrigger v-for="tab in tabs" :key="tab.value" :value="tab.value">
              {{ tab.label }}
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
              <template v-if="tab.count" #suffix="{ active }">
                <span
                  class="tabular-nums"
                  :class="active ? 'text-ink-gray-7' : 'text-ink-gray-5'"
                  >{{ tab.count }}</span
                >
              </template>
            </TabTrigger>
          </TabList>
          <!-- The add action sits over the list's right end, outside the
               scrolling list, so the rail runs under it. On a phone a solid
               band with a 16px fade lets the tabs pass under; it stops 1px
               short of the bottom so the rail stays visible. -->
          <div
            v-if="addAction"
            class="absolute bottom-px right-0 top-0 flex items-center bg-surface-base ps-2 pe-3 sm:bg-transparent sm:pe-5 sm:ps-0"
          >
            <span
              class="pointer-events-none absolute inset-y-0 -left-4 w-4 bg-gradient-to-r from-transparent to-surface-base sm:hidden"
              aria-hidden="true"
            />
            <Tooltip v-if="narrow" :text="addAction.label">
              <Button
                variant="subtle"
                size="lg"
                icon="lucide-plus"
                :aria-label="addAction.label"
                @click="addAction.run"
              />
            </Tooltip>
            <Button
              v-else
              variant="subtle"
              size="sm"
              icon-left="lucide-plus"
              :label="addAction.label"
              @click="addAction.run"
            />
          </div>
        </Tabs>

        <DealSidePanel v-if="showDetails" :deal="deal" class="min-h-0 flex-1" />
        <template v-else>
          <ScrollArea class="min-h-0 flex-1">
            <div class="mx-auto w-full max-w-[720px] px-3 pb-6 pt-4 sm:px-5">
              <!-- Phone only: the organization, then the deal in a line. -->
              <div class="pb-2 pt-2 sm:hidden">
                <h1
                  class="line-clamp-3 break-words text-lg-semibold text-ink-gray-9"
                >
                  {{ deal.org }}
                </h1>
                <p class="mt-1 text-p-sm text-ink-gray-5">
                  {{ money(deal.amount) }} · {{ deal.status }} ·
                  {{ owners[deal.owner].name }}
                </p>
                <div class="mt-3"><DealStatusMenu :deal="deal" /></div>
              </div>
              <DealTasks
                v-if="filter === 'task'"
                :deal="deal"
                :add-tick="taskTick"
              />
              <DealNotes
                v-else-if="filter === 'note'"
                :deal="deal"
                :add-tick="noteTick"
              />
              <DealTimeline v-else :deal="deal" :filter="filter" />
            </div>
          </ScrollArea>
          <DealComposer ref="composer" v-show="talks" :deal="deal" />
        </template>
      </div>

      <aside
        class="min-h-0 w-[22rem] shrink-0 border-s border-outline-gray-1 bg-surface-base max-sm:hidden"
      >
        <DealSidePanel :deal="deal" />
      </aside>
    </div>
  </div>
</template>
