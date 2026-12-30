<script setup lang="ts">
import { computed, ref } from 'vue'
import { Button, Checkbox, Dropdown } from 'frappe-ui'
import { List, ListRow, ListCell, ListRows } from 'frappe-ui/list'

// Index maths, not random numbers: every load shows the same tasks, and
// neighbouring rows rarely share a verb, subject, note or date.
const verbs = 'Review,Draft,Update,Plan,Test,Share,Fix,Audit'.split(',')
const subjects =
  'the onboarding emails,Q3 pricing page,invoice export,the search filters,release notes,customer interviews,the support macros,API rate limits,vendor contracts'.split(
    ',',
  )
const notes =
  'Leave comments in the doc before the Thursday sync.|Check every step on a phone as well as on desktop.|Keep it short: one page, three decisions at most.|Ask design for a second pass once the copy settles.|Loop in support so they can answer on day one.'.split(
    '|',
  )

const tasks = ref(
  Array.from({ length: 1000 }, (_, i) => {
    const n = i + 1
    const [due, color] =
      n % 67 === 0
        ? [`Today ${n % 2 ? '1:30 PM' : '10:00 AM'}`, 'text-ink-red-5']
        : n % 17 === 3
          ? [`Overdue · Apr ${1 + (n % 9)}`, 'text-ink-red-5']
          : n % 13 === 2
            ? ['Tomorrow', 'text-ink-amber-6']
            : [`May ${1 + ((n * 7) % 28)}`, 'text-ink-green-6']
    return {
      id: String(n),
      title: `${verbs[(n * 5) % 8]} ${subjects[(n * 4 + (n >> 3)) % 9]}`,
      description: notes[(n * 3) % 5],
      due,
      color,
      done: n % 67 !== 0 && (n * 7) % 11 < 3,
    }
  }),
)

const dueToday = computed(
  () => tasks.value.filter((t) => t.due.startsWith('Today') && !t.done).length,
)

const deleteAction = (id: string) => [
  {
    label: 'Delete',
    icon: 'lucide-trash-2',
    theme: 'red' as const,
    onClick: () => (tasks.value = tasks.value.filter((t) => t.id !== id)),
  },
]
</script>

<template>
  <div class="w-full">
    <p class="mb-2 text-sm text-ink-gray-5">
      {{ tasks.length.toLocaleString('en-US') }} tasks · {{ dueToday }} due
      today
    </p>
    <!-- The scroll container is app-owned: ListRows windows against it.
         rowHeight fits two lines; the date and ⋯ columns keep their width
         while the ⋯ is hidden, so the dates line up. -->
    <div class="h-96 overflow-y-auto">
      <List
        divider="full"
        :columns="['auto', 'minmax(0,1fr)', 'auto', 'auto']"
        :row-height="68"
      >
        <ListRows :items="tasks" virtual v-slot="{ item: task }">
          <ListRow class="py-3" hoverable>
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
              </div>
            </ListCell>
            <ListCell
              class="gap-2 self-start text-base"
              :class="task.done ? 'text-ink-gray-4' : task.color"
            >
              <span
                class="lucide-calendar size-4 shrink-0"
                aria-hidden="true"
              />
              <span class="whitespace-nowrap">{{ task.due }}</span>
            </ListCell>
            <ListCell reveal="hover" class="self-start">
              <Dropdown :options="deleteAction(task.id)" align="end">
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
        </ListRows>
      </List>
    </div>
  </div>
</template>
