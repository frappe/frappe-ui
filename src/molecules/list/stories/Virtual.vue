<script setup lang="ts">
import { computed, ref } from 'vue'
import { Button, Checkbox, Dropdown } from 'frappe-ui'
import { List, ListRow, ListCell, ListRows } from 'frappe-ui/list'

type Due = 'overdue' | 'today' | 'tomorrow' | 'later'

const verbs = [
  'Review',
  'Draft',
  'Update',
  'Plan',
  'Test',
  'Share',
  'Clean up',
  'Prepare',
  'Fix',
  'Document',
  'Schedule',
  'Audit',
]
const subjects = [
  'the onboarding emails',
  'Q3 pricing page',
  'invoice export',
  'the search filters',
  'mobile checkout flow',
  'release notes for 2.4',
  'customer interview notes',
  'the support macros',
  'team offsite agenda',
  'dashboard empty states',
  'API rate limits',
  'the hiring scorecard',
  'vendor contracts',
  'dark mode colours',
]
const details = [
  'Leave comments in the doc before the Thursday sync.',
  'Check every step on a phone as well as on desktop.',
  'Pull last month’s numbers and flag anything that moved.',
  'Keep it short: one page, three decisions at most.',
  'Ask design for a second pass once the copy settles.',
  'Loop in support so they can answer questions on day one.',
  'Compare against what Linear and Notion do today.',
  'Write down what we decided and why, for whoever picks it up next.',
]
const laterDays = ['Apr 14', 'Apr 16', 'Apr 18', 'Apr 22', 'Apr 25', 'May 2']
const overdueDays = ['Apr 3', 'Apr 7', 'Apr 9']

// Seeded, so every render and every reload shows the same 1,000 tasks.
function seeded(seed: number) {
  // mulberry32
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function generateTasks(count: number) {
  const random = seeded(7)
  const pick = <T,>(list: T[]) => list[Math.floor(random() * list.length)]
  return Array.from({ length: count }, (_, i) => {
    const roll = random()
    const when: Due =
      roll < 0.06
        ? 'overdue'
        : roll < 0.075
          ? 'today'
          : roll < 0.15
            ? 'tomorrow'
            : 'later'
    const due = {
      overdue: pick(overdueDays),
      today: `Today ${pick(['10:00 AM', '1:30 PM', '3:00 PM', '5:00 PM'])}`,
      tomorrow: 'Tomorrow',
      later: pick(laterDays),
    }[when]
    return {
      id: String(i + 1),
      title: `${pick(verbs)} ${pick(subjects)}`,
      description: pick(details),
      due,
      when,
      done: when !== 'today' && random() < 0.3,
    }
  })
}

const tasks = ref(generateTasks(1000))

const dueToday = computed(
  () => tasks.value.filter((t) => t.when === 'today' && !t.done).length,
)

const dueColor: Record<Due, string> = {
  overdue: 'text-ink-red-5',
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
  <div class="w-full">
    <p class="mb-2 text-sm text-ink-gray-5">
      {{ tasks.length.toLocaleString('en-US') }} tasks · {{ dueToday }} due
      today
    </p>
    <!-- The scroll container is app-owned: ListRows finds the nearest
         scrollable ancestor and windows against it. rowHeight fits the
         title and description; the 2px between hoverable rows is added to
         it in the windowing math. The due date has its own column, so the
         text truncates before it, and the ⋯ column after it keeps its space
         while hidden, so the dates line up and never shift. -->
    <div class="h-96 overflow-y-auto">
      <List
        class="w-full"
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
              :class="task.done ? 'text-ink-gray-4' : dueColor[task.when]"
            >
              <span
                class="lucide-calendar size-4 shrink-0"
                aria-hidden="true"
              />
              <span class="whitespace-nowrap">{{
                task.when === 'overdue' ? `Overdue · ${task.due}` : task.due
              }}</span>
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
        </ListRows>
      </List>
    </div>
  </div>
</template>
