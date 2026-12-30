<script setup lang="ts">
import { ref } from 'vue'
import { Avatar, Button, Icon, Rating, Tooltip } from 'frappe-ui'
import { Kanban, KanbanCard, KanbanCards, KanbanColumn } from 'frappe-ui/kanban'
import type {
  KanbanColumnProps,
  KanbanColumnValue,
  KanbanItem,
} from 'frappe-ui/kanban'

const columns: KanbanColumnProps[] = [
  { value: 'Applied', label: 'Applied', color: 'gray' },
  { value: 'Interview', label: 'Interview', color: 'violet' },
]

// prettier-ignore
const applicants = ref<KanbanItem[]>([
  { name: 'A-1', person: 'Priya Nair', job: 'Frontend Engineer', location: 'Bengaluru', applied: 'Dec 12', rating: 0, status: 'Applied' },
  { name: 'A-2', person: 'Tomás Herrera', job: 'Product Designer', location: 'Lisbon', applied: 'Dec 11', rating: 0, status: 'Applied' },
  { name: 'A-3', person: 'Aoife Gallagher-Montgomery-Okonkwo', job: 'Customer Support Engineer, Enterprise Accounts', location: 'Dublin', applied: 'Dec 10', rating: 0, status: 'Applied' },
  { name: 'A-4', person: 'Daniel Kim', job: 'Frontend Engineer', location: 'Seoul', applied: 'Dec 4', rating: 3, status: 'Interview' },
  { name: 'A-5', person: 'Sana Qureshi', job: 'Data Analyst', location: 'Remote', applied: 'Dec 2', rating: 4, status: 'Interview' },
  { name: 'A-6', person: 'Lukas Brandt', job: 'Backend Engineer', location: 'Berlin', applied: 'Dec 9', rating: 4.5, status: 'Applied' },
  { name: 'A-7', person: 'Grace Okafor', job: 'Engineering Manager', location: 'London', applied: 'Nov 28', rating: 5, status: 'Interview' },
])

let next = 10
function addApplicant(status: KanbanColumnValue) {
  applicants.value = [
    ...applicants.value,
    {
      name: `A-${next++}`,
      person: 'New applicant',
      job: 'Open role',
      location: 'Remote',
      applied: 'Dec 20',
      rating: 0,
      status,
    },
  ]
}
</script>

<template>
  <div class="h-[440px] w-full">
    <Kanban v-model:items="applicants" group-by="status" item-key="name">
      <KanbanColumn
        v-for="column in columns"
        :key="column.value"
        v-bind="column"
      >
        <template #header-actions>
          <Tooltip text="Add applicant">
            <Button
              variant="ghost"
              size="xs"
              icon="lucide-plus"
              label="Add applicant"
              @click="addApplicant(column.value)"
            />
          </Tooltip>
        </template>
        <KanbanCards v-slot="{ item }">
          <KanbanCard :item="item">
            <!-- Cancels the card's padding, so the head's rule spans it. -->
            <div class="-m-3 pb-3">
              <div
                class="flex h-11 items-center gap-2 border-b px-3.5 dark:border-outline-gray-2"
              >
                <Avatar :label="item.person" size="xs" class="shrink-0" />
                <span
                  class="min-w-0 flex-1 truncate text-base-medium text-ink-gray-7"
                >
                  {{ item.person }}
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
                  <span class="min-w-0 truncate">{{ item.job }}</span>
                </div>
                <div class="flex h-4 items-center gap-2">
                  <Icon
                    icon="lucide-map-pin"
                    class="size-4 shrink-0 text-ink-gray-5"
                  />
                  <span class="min-w-0 truncate">{{ item.location }}</span>
                </div>
                <div class="flex h-4 items-center gap-2">
                  <Icon
                    icon="lucide-calendar"
                    class="size-4 shrink-0 text-ink-gray-5"
                  />
                  <span class="min-w-0 truncate">
                    Applied {{ item.applied }}
                  </span>
                </div>
                <div class="flex h-4 items-center gap-2">
                  <Icon
                    icon="lucide-star"
                    class="size-4 shrink-0 text-ink-gray-5"
                  />
                  <Rating
                    v-if="item.rating"
                    :model-value="item.rating"
                    :step="0.5"
                    size="sm"
                    disabled
                  />
                  <span v-else class="text-ink-gray-4">Not rated</span>
                </div>
              </div>
            </div>
          </KanbanCard>
        </KanbanCards>
      </KanbanColumn>
    </Kanban>
  </div>
</template>
