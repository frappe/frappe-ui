<script setup>
import { computed } from 'vue'
import { List, ListCell, ListRow, ListRows } from 'frappe-ui/list'
import {
  isDone,
  priorityColor,
  priorityIcon,
  sortTasks,
} from '../lib/dealItems'
import DealItemsEmpty from './DealItemsEmpty.vue'
import DealTaskAssignee from './DealTaskAssignee.vue'
import DealTaskDue from './DealTaskDue.vue'
import DealTaskMenu from './DealTaskMenu.vue'

// The deal's tasks as the Tasks recipe draws one: a status menu, the title, a
// priority menu, the due date and the assignee, in fixed columns so they line
// up down the list. The row stays static and a stretched button opens the task;
// the menus and the avatar sit above it. Below `xl` the main column is narrow,
// so priority and due fold into a line under the title. New task lives in the
// deal page's tab bar.
const props = defineProps({ tasks: { type: Array, required: true } })
const emit = defineEmits(['edit'])
const rows = computed(() => sortTasks(props.tasks))
const columns = {
  base: ['1rem', 'minmax(0,1fr)', '2rem'],
  xl: ['1rem', 'minmax(0,1fr)', '1rem', '7.5rem', '2rem'],
}
</script>

<template>
  <section>
    <DealItemsEmpty v-if="!tasks.length" copy="No tasks on this deal yet." />
    <template v-else>
      <List :columns="columns" class="-mx-3 list-gap-3 list-row-px-3">
        <ListRows :items="rows" row-key="id" v-slot="{ item: task }">
          <!-- Menus inside the row mean it can't be a button, so a stretched button opens it. frappe-ui doesn't know it's clickable: data-interactive fades the dividers, the classes draw the hover. -->
          <ListRow
            data-interactive
            class="cursor-pointer max-xl:py-2.5 xl:h-10 active:bg-surface-gray-2 sm:rounded-5 sm:hover:bg-surface-gray-1"
          >
            <ListCell>
              <button
                type="button"
                class="absolute inset-0 sm:rounded-5"
                :aria-label="`Edit ${task.title}`"
                @click="emit('edit', task)"
              />
              <DealTaskMenu
                :task="task"
                field="status"
                class="-mx-1.5 max-sm:-mx-3"
              />
            </ListCell>
            <ListCell>
              <div class="flex min-w-0 flex-1 flex-col">
                <span
                  class="min-w-0 break-words text-base-medium line-clamp-2 xl:truncate"
                  :class="isDone(task) ? 'text-ink-gray-5' : 'text-ink-gray-8'"
                >
                  {{ task.title }}
                </span>
                <div class="mt-1 flex min-w-0 items-center gap-2 xl:hidden">
                  <span
                    class="size-4 shrink-0"
                    :class="[
                      priorityIcon[task.priority],
                      priorityColor[task.priority],
                    ]"
                    role="img"
                    :aria-label="`${task.priority} priority`"
                  />
                  <DealTaskDue
                    :task="task"
                    relative
                    @click="emit('edit', task)"
                  />
                </div>
              </div>
            </ListCell>
            <ListCell class="max-xl:hidden">
              <DealTaskMenu :task="task" field="priority" class="-mx-1.5" />
            </ListCell>
            <ListCell class="max-xl:hidden">
              <DealTaskDue :task="task" relative @click="emit('edit', task)" />
            </ListCell>
            <ListCell class="justify-end">
              <DealTaskAssignee :task="task" @click="emit('edit', task)" />
            </ListCell>
          </ListRow>
        </ListRows>
      </List>
    </template>
  </section>
</template>
