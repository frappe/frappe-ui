<script setup lang="ts">
import { ref } from 'vue'
import { Button, Icon, Tooltip } from 'frappe-ui'
import { Kanban, KanbanCard, KanbanCards, KanbanColumn } from 'frappe-ui/kanban'
import type {
  KanbanColumnProps,
  KanbanColumnValue,
  KanbanItem,
  KanbanMoveEvent,
} from 'frappe-ui/kanban'

const columns: KanbanColumnProps[] = [
  { value: 'Applied', label: 'Applied', icon: 'lucide-inbox' },
  { value: 'Interview', label: 'Interview', color: 'violet' },
]

const candidates = ref<KanbanItem[]>([
  {
    name: 'C-1',
    title: 'Priya Nair',
    role: 'Frontend engineer',
    applied: 'Dec 12',
    status: 'Applied',
  },
  {
    name: 'C-2',
    title: 'Tomás Ferreira',
    role: 'Product designer',
    applied: 'Dec 11',
    status: 'Applied',
  },
  {
    name: 'C-3',
    title: 'Aiko Tanaka',
    role: 'Frontend engineer',
    applied: 'Dec 4',
    status: 'Interview',
  },
  {
    name: 'C-4',
    title: 'Daniel Okafor-Whitfield',
    role: 'Engineering manager, payments platform',
    applied: 'Dec 3',
    status: 'Interview',
  },
  {
    name: 'C-5',
    title: 'Sana Qureshi',
    role: 'Data analyst',
    applied: 'Dec 10',
    status: 'Applied',
  },
  {
    name: 'C-6',
    title: 'Lukas Brandt',
    role: 'Backend engineer',
    applied: 'Dec 9',
    status: 'Applied',
  },
  {
    name: 'C-7',
    title: 'Grace Okafor',
    role: 'Product manager',
    applied: 'Nov 29',
    status: 'Interview',
  },
])

let next = 8
function addCandidate(status: KanbanColumnValue) {
  candidates.value = [
    ...candidates.value,
    {
      name: `C-${next++}`,
      title: 'New candidate',
      role: 'Open role',
      applied: 'Dec 20',
      status,
    },
  ]
}

const lastMove = ref('')

// The board emits the move; the page decides what to keep. Here it updates
// its own list, as it would after the server accepts the new status.
function onMove({ item, from, to, index }: KanbanMoveEvent) {
  const rest = candidates.value.filter((c) => c.name !== item.name)
  const inTarget = rest.filter((c) => c.status === to)
  const before = inTarget[index]
  const at = before ? rest.indexOf(before) : rest.length
  rest.splice(at, 0, { ...item, status: to })
  candidates.value = rest
  lastMove.value = `${item.title}: ${from} → ${to}`
}
</script>

<template>
  <div class="flex h-[420px] w-full flex-col gap-3">
    <Kanban
      :items="candidates"
      group-by="status"
      item-key="name"
      class="min-h-0 flex-1"
      @move="onMove"
    >
      <KanbanColumn
        v-for="column in columns"
        :key="column.value"
        v-bind="column"
      >
        <template #header-actions>
          <Tooltip text="Add candidate">
            <Button
              variant="ghost"
              size="xs"
              icon="lucide-plus"
              label="Add candidate"
              @click="addCandidate(column.value)"
            />
          </Tooltip>
        </template>
        <KanbanCards v-slot="{ item }">
          <KanbanCard :item="item">
            <!-- Cancels the card's padding, so the head's rule spans it. -->
            <div class="-m-3 pb-3">
              <div
                class="flex h-11 items-center border-b px-3.5 dark:border-outline-gray-2"
              >
                <span
                  class="min-w-0 flex-1 truncate text-base-medium text-ink-gray-7"
                >
                  {{ item.title }}
                </span>
              </div>
              <div
                class="mt-2.5 flex flex-col gap-3.5 px-4 text-base text-ink-gray-6"
              >
                <div class="flex h-4 items-center gap-2">
                  <Icon
                    icon="lucide-briefcase"
                    class="size-4 shrink-0 text-ink-gray-5"
                  />
                  <span class="min-w-0 truncate">{{ item.role }}</span>
                </div>
                <div class="flex h-4 items-center gap-2">
                  <Icon
                    icon="lucide-calendar"
                    class="size-4 shrink-0 text-ink-gray-5"
                  />
                  <span class="min-w-0 truncate"
                    >Applied {{ item.applied }}</span
                  >
                </div>
              </div>
            </div>
          </KanbanCard>
        </KanbanCards>
      </KanbanColumn>
    </Kanban>
    <p class="text-sm text-ink-gray-5" aria-live="polite">
      {{ lastMove || 'Drag a candidate to another stage.' }}
    </p>
  </div>
</template>
