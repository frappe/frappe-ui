<script setup>
import { computed } from 'vue'
import { Avatar, Button, Progress, ScrollArea, toast } from 'frappe-ui'
import { checklistDone, imageOf, projects, taskById } from '../lib/tasks'
import TaskActivity from './TaskActivity.vue'
import TaskChecklist from './TaskChecklist.vue'
import TaskDescription from './TaskDescription.vue'
import TaskField from './TaskField.vue'
import TaskHeader from './TaskHeader.vue'
import TaskRailCard from './TaskRailCard.vue'
import TaskTitle from './TaskTitle.vue'

// The task detail page: the content on the left, a card rail on the right, and
// the activity as the spine of the page. Everything it shows comes from the
// shared pieces; this file only lays them out.
const props = defineProps({ taskId: { type: Number, required: true } })
const task = computed(() => taskById(props.taskId))

// The Properties card: a generic icon, a muted label and the value. Labels
// have a card of their own.
const rail = [
  { field: 'status', label: 'Status', icon: 'lucide-loader' },
  { field: 'priority', label: 'Priority', icon: 'lucide-flag' },
  { field: 'assignees', label: 'Assignees', icon: 'lucide-users' },
  { field: 'due', label: 'Due date', icon: 'lucide-calendar' },
]

const project = computed(() =>
  projects.find((p) => p.name === task.value?.project),
)
const opened = computed(
  () => task.value?.activity.find((e) => e.type === 'created')?.time,
)
const updated = computed(() => task.value?.activity.at(-1)?.time)
async function copyId() {
  try {
    await navigator.clipboard.writeText(`#${task.value.id}`)
  } catch {}
  toast.success('Task ID copied')
}

const checklistValue = computed(() => {
  const total = task.value?.checklist.length || 0
  return total ? (checklistDone(task.value) / total) * 100 : 0
})
</script>

<template>
  <div v-if="task" class="flex min-h-0 flex-1 flex-col">
    <TaskHeader :task="task" />
    <ScrollArea class="min-h-0 flex-1">
      <!-- The rail spans the four left rows. A spanning item that is taller
           than them hands its extra height to the rows' auto tracks, which
           stretched the gaps on a sparse task; the last row is `1fr` so the
           extra goes below the activity instead.

           One column on a phone, in reading order: title, Properties, Labels,
           description, Checklist (its own header carries the progress there,
           so the rail card is dropped), Activity, Details. The aside and its
           wrapper are `contents` there, so each card is its own item and
           `order-*` interleaves them with the left column. From `sm` the cards
           stack in the sticky rail on the right. -->
      <div
        class="flex flex-col gap-6 pb-16 sm:grid sm:grid-cols-[minmax(0,1fr)_21.25rem] sm:grid-rows-[auto_auto_auto_1fr] sm:gap-0"
      >
        <div
          class="order-1 mx-auto w-full max-w-[640px] px-3 pt-6 sm:col-start-1 sm:row-start-1 sm:px-5 sm:pt-10"
        >
          <TaskTitle v-model="task.title" />
        </div>

        <aside
          class="contents sm:col-start-2 sm:row-span-4 sm:row-start-1 sm:block sm:pr-5"
        >
          <div
            class="contents sm:block sm:space-y-4 sm:sticky sm:top-0 sm:pt-6"
          >
            <TaskRailCard title="Properties" class="order-2 mx-3 sm:mx-0">
              <dl
                class="-mx-2 grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-y-1"
              >
                <template v-for="row in rail" :key="row.field">
                  <dt
                    class="flex items-center gap-2 pl-2 text-sm text-ink-gray-5"
                  >
                    <span
                      class="size-4 shrink-0"
                      :class="row.icon"
                      aria-hidden="true"
                    />
                    {{ row.label }}
                  </dt>
                  <dd class="min-w-0">
                    <TaskField :task="task" :field="row.field" />
                  </dd>
                </template>
              </dl>
            </TaskRailCard>

            <TaskRailCard
              title="Labels"
              bottom-hang="-mb-0.5"
              class="order-3 mx-3 sm:mx-0"
            >
              <TaskField :task="task" field="labels" />
            </TaskRailCard>

            <TaskRailCard
              v-if="task.checklist.length"
              class="hidden sm:block"
              bottom-hang=""
              title="Checklist"
            >
              <div class="space-y-2">
                <div class="text-base-medium text-ink-gray-8">
                  {{ checklistDone(task) }} of {{ task.checklist.length }} done
                </div>
                <Progress size="md" label="" :value="checklistValue" />
              </div>
            </TaskRailCard>

            <TaskRailCard
              title="Details"
              collapsible
              class="order-8 mx-3 sm:mx-0"
            >
              <dl
                class="-mx-2 grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-y-1 text-base text-ink-gray-8"
              >
                <dt
                  class="flex items-center gap-2 pl-2 text-sm text-ink-gray-5"
                >
                  <span
                    class="lucide-folder size-4 shrink-0"
                    aria-hidden="true"
                  />
                  Project
                </dt>
                <dd class="flex min-h-7 min-w-0 items-center gap-2 px-2">
                  <span
                    class="size-4 shrink-0 text-ink-gray-6"
                    :class="project?.icon"
                    aria-hidden="true"
                  />
                  <span class="truncate">{{ task.project }}</span>
                </dd>

                <dt
                  class="flex items-center gap-2 pl-2 text-sm text-ink-gray-5"
                >
                  <span
                    class="lucide-user size-4 shrink-0"
                    aria-hidden="true"
                  />
                  Created by
                </dt>
                <dd class="flex min-h-7 min-w-0 items-center gap-2 px-2">
                  <Avatar
                    :image="imageOf(task.owner)"
                    :label="task.owner"
                    size="xs"
                  />
                  <span class="truncate">{{ task.owner }}</span>
                </dd>

                <dt
                  class="flex items-center gap-2 pl-2 text-sm text-ink-gray-5"
                >
                  <span
                    class="lucide-calendar-plus size-4 shrink-0"
                    aria-hidden="true"
                  />
                  Created
                </dt>
                <dd class="flex min-h-7 items-center px-2">{{ opened }}</dd>

                <dt
                  class="flex items-center gap-2 pl-2 text-sm text-ink-gray-5"
                >
                  <span
                    class="lucide-clock size-4 shrink-0"
                    aria-hidden="true"
                  />
                  Updated
                </dt>
                <dd class="flex min-h-7 items-center px-2">{{ updated }}</dd>

                <dt
                  class="flex items-center gap-2 pl-2 text-sm text-ink-gray-5"
                >
                  <span
                    class="lucide-hash size-4 shrink-0"
                    aria-hidden="true"
                  />
                  Task ID
                </dt>
                <dd class="flex min-h-7 items-center justify-between pl-2">
                  <span>#{{ task.id }}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    icon="lucide-copy"
                    aria-label="Copy task ID"
                    @click="copyId"
                  />
                </dd>
              </dl>
            </TaskRailCard>
          </div>
        </aside>

        <div
          class="order-4 mx-auto w-full max-w-[640px] px-3 sm:col-start-1 sm:row-start-2 sm:px-5 sm:pt-6"
        >
          <TaskDescription :task="task" />
        </div>
        <div
          class="order-6 mx-auto w-full max-w-[640px] px-3 sm:col-start-1 sm:row-start-3 sm:px-5 sm:pt-8"
        >
          <TaskChecklist :task="task" />
        </div>
        <div
          class="order-7 mx-auto w-full max-w-[640px] px-3 pt-4 sm:col-start-1 sm:row-start-4 sm:px-5 sm:pt-12"
        >
          <TaskActivity :task="task" />
        </div>
      </div>
    </ScrollArea>
  </div>
</template>
