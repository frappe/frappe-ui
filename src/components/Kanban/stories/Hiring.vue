<script setup lang="ts">
import { ref } from 'vue'
import {
  Avatar,
  Button,
  Kanban,
  KanbanCard,
  KanbanCards,
  KanbanColumn,
  Rating,
} from 'frappe-ui'
import type {
  KanbanColumnProps,
  KanbanColumnValue,
  KanbanItem,
} from 'frappe-ui'

const columns: KanbanColumnProps[] = [
  { value: 'Applied', label: 'Applied', color: 'gray' },
  { value: 'Interview', label: 'Interview', color: 'violet' },
  { value: 'Offer', label: 'Offer', color: 'amber' },
]

// prettier-ignore
const applicants = ref<KanbanItem[]>([
  { name: 'A-1', person: 'Priya Nair', job: 'Frontend Engineer', rating: 0, status: 'Applied' },
  { name: 'A-2', person: 'Tomás Herrera', job: 'Product Designer', rating: 0, status: 'Applied' },
  { name: 'A-3', person: 'Aoife Gallagher-Montgomery-Okonkwo', job: 'Customer Support Engineer', rating: 0, status: 'Applied' },
  { name: 'A-4', person: 'Daniel Kim', job: 'Frontend Engineer', rating: 3, status: 'Interview' },
  { name: 'A-5', person: 'Sana Qureshi', job: 'Data Analyst', rating: 4, status: 'Interview' },
  { name: 'A-6', person: 'Lukas Brandt', job: 'Backend Engineer', rating: 4.5, status: 'Applied' },
  { name: 'A-7', person: 'Grace Okafor', job: 'Engineering Manager', rating: 5, status: 'Offer' },
  { name: 'A-8', person: 'Ravi Menon', job: 'Frontend Engineer', rating: 4, status: 'Offer' },
  { name: 'A-9', person: 'Elena Petrova', job: 'Backend Engineer', rating: 4, status: 'Applied' },
])

let next = 10
function addApplicant(status: KanbanColumnValue) {
  applicants.value = [
    ...applicants.value,
    {
      name: `A-${next++}`,
      person: 'New applicant',
      job: 'Open role',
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
        <KanbanCards v-slot="{ item }">
          <KanbanCard :item="item">
            <div class="flex items-center gap-2">
              <Avatar :label="item.person" size="md" />
              <div class="min-w-0 flex-1">
                <div class="truncate text-base-medium text-ink-gray-9">
                  {{ item.person }}
                </div>
                <div class="truncate text-sm text-ink-gray-5">
                  {{ item.job }}
                </div>
              </div>
            </div>
            <Rating
              v-if="item.rating"
              class="mt-2"
              :model-value="item.rating"
              :step="0.5"
              size="sm"
              disabled
            />
          </KanbanCard>
        </KanbanCards>
        <template #footer>
          <Button
            variant="ghost"
            icon-left="lucide-plus"
            label="Add applicant"
            class="w-full justify-start"
            @click="addApplicant(column.value)"
          />
        </template>
      </KanbanColumn>
    </Kanban>
  </div>
</template>
