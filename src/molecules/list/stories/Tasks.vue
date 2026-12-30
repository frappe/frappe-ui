<script setup lang="ts">
import { ref } from 'vue'
import { Button, Checkbox, Dropdown } from 'frappe-ui'
import { List, ListRow, ListCell } from 'frappe-ui/list'

type Due = 'today' | 'tomorrow' | 'later'

const tasks = ref([
  {
    id: '1',
    title: 'Set up user surveys',
    description: 'Seek out popular task apps designed to boost creative work.',
    due: 'Apr 8',
    when: 'later' as Due,
    done: true,
  },
  {
    id: '2',
    title: 'Analyze competitors',
    description: 'List what Todoist, Microsoft To Do and Google Tasks do well.',
    due: 'Apr 14',
    when: 'later' as Due,
    done: true,
  },
  {
    id: '3',
    title: 'Competitive analysis',
    description:
      'Study existing apps like Todoist, Microsoft To Do and Google Tasks.',
    due: 'Today 3:00 PM',
    when: 'today' as Due,
    done: false,
  },
  {
    id: '4',
    title: 'Review rival products and how they approach planning',
    description:
      'Explore popular task apps like Todoist, Microsoft To Do and Google Tasks to spark ideas and streamline the workflow.',
    due: 'Tomorrow',
    when: 'tomorrow' as Due,
    done: false,
  },
  {
    id: '5',
    title: 'Holistic competitor insights',
    description: 'Find the best task tools to spark creativity.',
    due: 'Tomorrow',
    when: 'tomorrow' as Due,
    done: false,
  },
])

const dueColor: Record<Due, string> = {
  today: 'text-ink-red-5',
  tomorrow: 'text-ink-amber-6',
  later: 'text-ink-green-6',
}

function taskActions(id: string) {
  return [
    { label: 'Duplicate', icon: 'lucide-copy', onClick: () => {} },
    {
      label: 'Delete',
      icon: 'lucide-trash-2',
      theme: 'red' as const,
      onClick: () => (tasks.value = tasks.value.filter((t) => t.id !== id)),
    },
  ]
}
</script>

<template>
  <!-- The ⋯ cell shows on hover, on keyboard focus and while its menu is
       open, and always on touch screens. -->
  <List class="w-full" divider="full">
    <ListRow v-for="task in tasks" :key="task.id" class="py-3" hoverable>
      <ListCell class="h-4 self-start">
        <Checkbox
          v-model="task.done"
          size="sm"
          :aria-label="`${task.title}, done`"
        />
      </ListCell>
      <ListCell>
        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <p
            class="truncate text-base-medium text-ink-gray-7"
            :class="task.done && 'line-through'"
          >
            {{ task.title }}
          </p>
          <p class="truncate text-p-base text-ink-gray-6">
            {{ task.description }}
          </p>
          <p
            class="mt-1 flex items-center gap-2 text-p-base"
            :class="task.done ? 'text-ink-gray-4' : dueColor[task.when]"
          >
            <span class="lucide-calendar size-4 shrink-0" aria-hidden="true" />
            {{ task.due }}
          </p>
        </div>
      </ListCell>
      <ListCell reveal="hover" class="self-start">
        <Dropdown :options="taskActions(task.id)" align="end">
          <Button
            class="-m-1"
            variant="ghost"
            size="xs"
            icon="lucide-ellipsis"
            :label="`More actions for ${task.title}`"
          />
        </Dropdown>
      </ListCell>
    </ListRow>
  </List>
</template>
