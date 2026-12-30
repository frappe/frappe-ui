<script setup lang="ts">
import { ref } from 'vue'
import { Avatar, Button, Icon, Tooltip } from 'frappe-ui'
import { Kanban, KanbanCard, KanbanCards, KanbanColumn } from 'frappe-ui/kanban'
import type {
  KanbanColumnProps,
  KanbanColumnValue,
  KanbanItem,
} from 'frappe-ui/kanban'

const columns: KanbanColumnProps[] = [
  { value: 'Todo', label: 'Todo', color: 'gray' },
  { value: 'Done', label: 'Done', color: 'green' },
]

// prettier-ignore
const tasks = (): KanbanItem[] => [
  { name: 'T-1', title: 'Write the brief', due: 'Dec 22', assignee: 'Asha Rao', status: 'Todo' },
  { name: 'T-2', title: 'Book the venue', due: 'Dec 18', overdue: true, assignee: 'Rahul Mehta', status: 'Todo' },
  { name: 'T-3', title: 'Send invites', due: 'Dec 16', assignee: 'Mei Lin', status: 'Done' },
]

let next = 4
function addTask(items: KanbanItem[], status: KanbanColumnValue) {
  items.push({
    name: `T-${next++}`,
    title: 'New task',
    due: 'Dec 24',
    assignee: 'Asha Rao',
    status,
  })
}

const boards = [
  { variant: 'ghost', label: 'Ghost, the default', items: ref(tasks()) },
  { variant: 'subtle', label: 'Subtle', items: ref(tasks()) },
] as const
</script>

<template>
  <div class="flex w-full flex-col gap-6">
    <div
      v-for="board in boards"
      :key="board.variant"
      class="flex flex-col gap-2"
    >
      <p class="text-sm-medium text-ink-gray-5">{{ board.label }}</p>
      <div class="h-[290px]">
        <Kanban
          v-model:items="board.items.value"
          :variant="board.variant"
          group-by="status"
        >
          <KanbanColumn
            v-for="column in columns"
            :key="column.value"
            v-bind="column"
          >
            <template #header-actions>
              <Tooltip text="Add task">
                <Button
                  variant="ghost"
                  size="xs"
                  icon="lucide-plus"
                  label="Add task"
                  @click="addTask(board.items.value, column.value)"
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
                    <div
                      class="flex h-4 items-center gap-2"
                      :class="item.overdue && 'text-ink-red-7'"
                    >
                      <Icon
                        icon="lucide-calendar"
                        class="size-4 shrink-0"
                        :class="!item.overdue && 'text-ink-gray-5'"
                      />
                      <span class="min-w-0 truncate">{{ item.due }}</span>
                    </div>
                    <div class="flex h-4 items-center gap-2">
                      <Icon
                        icon="lucide-user"
                        class="size-4 shrink-0 text-ink-gray-5"
                      />
                      <Avatar
                        :label="item.assignee"
                        size="xs"
                        class="shrink-0"
                      />
                      <span class="min-w-0 truncate">{{ item.assignee }}</span>
                    </div>
                  </div>
                </div>
              </KanbanCard>
            </KanbanCards>
          </KanbanColumn>
        </Kanban>
      </div>
    </div>
  </div>
</template>
