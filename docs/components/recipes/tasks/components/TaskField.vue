<script setup>
import { computed } from 'vue'
import { Avatar, Button, DatePicker, MultiSelect, Tag } from 'frappe-ui'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import {
  dueInfo,
  imageOf,
  labelDotClass,
  labelTheme,
  logEvent,
  priorities,
  priorityColor,
  priorityIcon,
  statuses,
  statusIcon,
  statusLabel,
} from '../lib/tasks'
import { assigneeOptions } from '../lib/assignees'
import { labelOptions } from '../lib/labels'

// One editable property of a task: a button that opens its picker, filling its
// row. An empty value reads as the action that fills it, with its icon. Labels
// are the exception: tags of their own with an "Add label" button beside them.
const props = defineProps({
  task: { type: Object, required: true },
  field: { type: String, required: true },
})

const fit = 'w-full [button&]:justify-start'
const muted = 'text-ink-gray-5'

const statusOptions = computed(() =>
  statuses.map((status) => ({
    label: statusLabel(status),
    icon: statusIcon[status],
    selected: props.task.status === status,
    onClick: () => setStatus(status),
  })),
)
const priorityOptions = computed(() =>
  priorities.map((priority) => ({
    label: priority,
    icon: priorityIcon[priority],
    selected: props.task.priority === priority,
    onClick: () => setPriority(priority),
  })),
)

function setStatus(status) {
  if (status === props.task.status) return
  props.task.status = status
  logEvent(props.task, 'status', status)
}
function setPriority(priority) {
  if (priority === props.task.priority) return
  props.task.priority = priority
  logEvent(props.task, 'priority', priority)
}
function removeLabel(label) {
  props.task.labels = props.task.labels.filter((l) => l !== label)
}
function setDue(due) {
  if ((due || '') === props.task.due) return
  props.task.due = due || ''
  if (due) logEvent(props.task, 'due', dueInfo(due, props.task.status).short)
}

const firstName = (name) => name.split(' ')[0]
const assigneeText = computed(() =>
  props.task.assignees.map(firstName).join(', '),
)

const due = computed(() => dueInfo(props.task.due, props.task.status))
</script>

<template>
  <PhoneDropdown v-if="field === 'status'" :options="statusOptions">
    <Button
      variant="ghost"
      size="sm"
      :class="fit"
      :aria-label="`Status: ${statusLabel(task.status)}`"
    >
      <template #prefix>
        <span
          class="size-4 text-ink-gray-6"
          :class="statusIcon[task.status]"
          aria-hidden="true"
        />
      </template>
      {{ statusLabel(task.status) }}
    </Button>
  </PhoneDropdown>

  <PhoneDropdown v-else-if="field === 'priority'" :options="priorityOptions">
    <Button
      variant="ghost"
      size="sm"
      :class="fit"
      :aria-label="`Priority: ${task.priority}`"
    >
      <template #prefix>
        <span
          class="size-4"
          :class="[priorityIcon[task.priority], priorityColor[task.priority]]"
          aria-hidden="true"
        />
      </template>
      {{ task.priority }}
    </Button>
  </PhoneDropdown>

  <MultiSelect
    v-else-if="field === 'assignees'"
    v-model="task.assignees"
    :options="assigneeOptions"
    placeholder="Search people"
  >
    <template #trigger>
      <Button
        variant="ghost"
        size="sm"
        :class="fit"
        :aria-label="`Assignees: ${task.assignees.join(', ') || 'none'}`"
      >
        <template #prefix>
          <span v-if="task.assignees.length" class="flex shrink-0 -space-x-1">
            <Avatar
              v-for="name in task.assignees.slice(0, 3)"
              :key="name"
              :image="imageOf(name)"
              :label="name"
              size="xs"
            />
          </span>
          <span
            v-else
            class="lucide-user-plus size-4 text-ink-gray-5"
            aria-hidden="true"
          />
        </template>
        <span v-if="task.assignees.length" class="truncate">
          {{ assigneeText }}
        </span>
        <span v-else :class="muted">Assign</span>
      </Button>
    </template>
    <template #item-prefix="{ item }">
      <Avatar :image="imageOf(item.value)" :label="item.label" size="xs" />
    </template>
  </MultiSelect>

  <DatePicker
    v-else-if="field === 'due'"
    :model-value="task.due"
    @update:model-value="setDue"
  >
    <template #trigger="{ open, setOpen }">
      <Button
        variant="ghost"
        size="sm"
        :class="fit"
        :aria-label="due ? `Due date: ${due.short}` : 'Set due date'"
        @click="setOpen(!open)"
      >
        <template #prefix>
          <span
            v-if="!due"
            class="lucide-calendar size-4 text-ink-gray-5"
            aria-hidden="true"
          />
        </template>
        <span v-if="!due" :class="muted">Set due date</span>
        <span v-else :class="due.overdue && 'text-ink-red-5'">
          {{ due.short }}
        </span>
      </Button>
    </template>
  </DatePicker>

  <div v-else-if="field === 'labels'" class="flex flex-wrap items-center gap-1">
    <Tag
      v-for="label in task.labels"
      :key="label"
      :label="label"
      :theme="labelTheme[label]"
      size="md"
      dismissible
      @dismiss="removeLabel(label)"
    />
    <MultiSelect
      v-model="task.labels"
      :options="labelOptions"
      placeholder="Search labels"
    >
      <template #trigger>
        <Button
          variant="ghost"
          size="sm"
          aria-label="Add label"
          :class="!task.labels.length && '-ml-2.5'"
        >
          <template #prefix>
            <span
              class="size-4 text-ink-gray-5"
              :class="task.labels.length ? 'lucide-plus' : 'lucide-tag'"
              aria-hidden="true"
            />
          </template>
          <span :class="muted">Add label</span>
        </Button>
      </template>
      <template #item-prefix="{ item }">
        <span
          class="size-1.5 rounded-full"
          :class="labelDotClass(item.value)"
          aria-hidden="true"
        />
      </template>
    </MultiSelect>
  </div>
</template>
