<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import {
  Avatar,
  BottomSheet,
  Button,
  DatePicker,
  Dialog,
  FormControl,
  MultiSelect,
  Select,
  Textarea,
  toast,
} from 'frappe-ui'
import { usePhone } from '../../shell/phone'
import { assigneeOptions } from '../lib/assignees'
import { labelOptions } from '../lib/labels'
import {
  createTask,
  imageOf,
  labelDotClass,
  list,
  priorities,
  priorityColor,
  priorityIcon,
  projects,
  statusIcon,
  statusLabel,
  statuses,
} from '../lib/tasks'

// New task: a title and the five things the list shows. It opens with sensible
// answers, so a title is all it takes.
const open = defineModel('open', { type: Boolean, default: false })
// A phone gets a sheet where a desktop gets a dialog; the form is the same.
const phone = usePhone()

const blank = () => ({
  title: '',
  project: list.view === 'My tasks' ? projects[0].name : list.view,
  status: 'Todo',
  priority: 'Medium',
  assignees: assigneeOptions.some((o) => o.value === list.viewer)
    ? [list.viewer]
    : [],
  due: '',
  labels: [],
  description: '',
})
const form = reactive(blank())
const error = ref('')

// Description is optional, so it starts as a button. Once added the field stays
// for the rest of the dialog session.
const showDescription = ref(false)
const description = ref(null)
async function addDescription() {
  showDescription.value = true
  await nextTick()
  description.value?.focus()
}

watch(open, (isOpen) => {
  showDescription.value = false
  if (!isOpen) return
  Object.assign(form, blank())
  error.value = ''
})

const options = {
  project: projects.map((p) => ({ label: p.name, value: p.name })),
  status: statuses.map((s) => ({ label: statusLabel(s), value: s })),
  priority: priorities.map((p) => ({ label: p, value: p })),
}
// Same icon and colour the list and detail page draw, by field and value.
const iconOf = {
  status: (v) => statusIcon[v],
  priority: (v) => priorityIcon[v],
}
const tintOf = {
  status: () => 'text-ink-gray-6',
  priority: (v) => priorityColor[v],
}

function create() {
  if (!form.title.trim()) {
    error.value = 'Give the task a title'
    return false
  }
  createTask(form)
  open.value = false
  showDescription.value = false
  toast.success('Task created')
  return true
}

const actions = computed(() => [
  {
    label: 'Create task',
    variant: 'solid',
    theme: 'gray',
    onClick: create,
  },
])
</script>

<template>
  <component
    :is="phone ? BottomSheet : Dialog"
    v-model:open="open"
    title="New task"
    v-bind="phone ? {} : { size: 'md', actions }"
  >
    <div
      class="space-y-4"
      :class="phone && 'px-4 pb-6'"
      @keydown.enter.prevent="create"
    >
      <FormControl
        v-model="form.title"
        label="Title"
        required
        :error="error"
        @update:model-value="error = ''"
      />
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormControl
          v-model="form.project"
          type="select"
          label="Project"
          :options="options.project"
        />
        <Select v-model="form.status" label="Status" :options="options.status">
          <template #item-prefix="{ item }">
            <span
              class="size-4 shrink-0"
              :class="[iconOf.status(item.value), tintOf.status(item.value)]"
              aria-hidden="true"
            />
          </template>
        </Select>
        <Select
          v-model="form.priority"
          label="Priority"
          :options="options.priority"
        >
          <template #item-prefix="{ item }">
            <span
              class="size-4 shrink-0"
              :class="[
                iconOf.priority(item.value),
                tintOf.priority(item.value),
              ]"
              aria-hidden="true"
            />
          </template>
        </Select>
        <MultiSelect
          v-model="form.assignees"
          :options="assigneeOptions"
          label="Assignees"
          placeholder="Select people"
        >
          <template #prefix>
            <span v-if="form.assignees.length" class="flex -space-x-1">
              <Avatar
                v-for="name in form.assignees.slice(0, 3)"
                :key="name"
                :image="imageOf(name)"
                :label="name"
                size="xs"
              />
            </span>
            <span
              v-else
              class="lucide-users size-4 text-ink-gray-5"
              aria-hidden="true"
            />
          </template>
          <template #summary="{ selectedOptions, summary }">
            <template v-if="selectedOptions.length">
              {{ selectedOptions.map((o) => o.label.split(' ')[0]).join(', ') }}
            </template>
            <template v-else>{{ summary }}</template>
          </template>
          <template #item-prefix="{ item }">
            <Avatar
              :image="imageOf(item.value)"
              :label="item.label"
              size="xs"
            />
          </template>
        </MultiSelect>
        <DatePicker v-model="form.due" label="Due date" />
        <MultiSelect
          v-model="form.labels"
          :options="labelOptions"
          label="Labels"
          placeholder="Add labels"
        >
          <template #prefix>
            <span
              v-if="form.labels.length"
              class="flex shrink-0 items-center gap-1"
            >
              <span
                v-for="l in form.labels.slice(0, 3)"
                :key="l"
                class="size-1.5 rounded-full"
                :class="labelDotClass(l)"
                aria-hidden="true"
              />
            </span>
            <span
              v-else
              class="lucide-tag size-4 text-ink-gray-5"
              aria-hidden="true"
            />
          </template>
          <template #summary="{ selectedOptions, summary }">
            <template v-if="selectedOptions.length">
              {{ selectedOptions.map((o) => o.label).join(', ') }}
            </template>
            <template v-else>{{ summary }}</template>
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
      <!-- Last, after every other field: a button that becomes the field. -->
      <Button
        v-if="!showDescription"
        variant="outline"
        icon-left="lucide-plus"
        label="Add description"
        @click="addDescription"
      />
      <Textarea
        v-else
        ref="description"
        v-model="form.description"
        label="Description"
        placeholder="Add more detail"
        :rows="3"
      />
      <Button
        v-if="phone"
        class="w-full"
        variant="solid"
        theme="gray"
        label="Create task"
        @click="create"
      />
    </div>
  </component>
</template>
