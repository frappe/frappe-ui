<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { DatePicker, Dialog, FormControl, toast } from 'frappe-ui'
import { addTask, me, owners } from '../lib/deals'
import { priorities, taskStatuses } from '../lib/dealItems'

// New task, or edit one: a title and the fields a row shows. It opens with
// sensible answers, so a title is all it takes. Enter in the title saves.
const open = defineModel('open', { type: Boolean, default: false })
const props = defineProps({
  deal: { type: Object, required: true },
  task: { type: Object, default: null },
})

const blank = () => ({
  title: '',
  description: '',
  status: 'Todo',
  priority: 'Medium',
  due: '',
  assignee: me,
})
const form = reactive(blank())
const error = ref('')

watch(open, (isOpen) => {
  if (!isOpen) return
  const t = props.task
  Object.assign(
    form,
    t
      ? {
          title: t.title,
          description: t.description || '',
          status: t.status,
          priority: t.priority,
          due: t.due || '',
          assignee: t.assignee,
        }
      : blank(),
  )
  error.value = ''
})

const options = {
  status: taskStatuses.map((v) => ({ label: v, value: v })),
  priority: priorities.map((v) => ({ label: v, value: v })),
  assignee: Object.values(owners).map((o) => ({
    label: o.name,
    value: o.name,
  })),
}

function save() {
  const title = form.title.trim()
  if (!title) {
    error.value = 'Give the task a title'
    return false
  }
  const fields = { ...form, title, description: form.description.trim() }
  if (props.task) {
    Object.assign(props.task, fields)
    toast.success('Task saved')
  } else {
    const { assignee, ...extra } = fields
    addTask(props.deal, title, assignee, extra)
    toast.success('Task created')
  }
  open.value = false
  return true
}

const actions = computed(() => [
  {
    label: props.task ? 'Save' : 'Create task',
    variant: 'solid',
    theme: 'gray',
    onClick: save,
  },
])
</script>

<template>
  <Dialog
    v-model:open="open"
    :title="task ? 'Edit task' : 'New task'"
    size="md"
    :actions="actions"
  >
    <div class="space-y-4">
      <div @keydown.enter.prevent="save">
        <FormControl
          v-model="form.title"
          label="Title"
          required
          :error="error"
          @update:model-value="error = ''"
        />
      </div>
      <FormControl
        v-model="form.description"
        type="textarea"
        label="Description"
        :rows="3"
      />
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormControl
          v-model="form.status"
          type="select"
          label="Status"
          :options="options.status"
        />
        <FormControl
          v-model="form.priority"
          type="select"
          label="Priority"
          :options="options.priority"
        />
        <FormControl
          v-model="form.assignee"
          type="select"
          label="Assignee"
          :options="options.assignee"
        />
        <DatePicker v-model="form.due" label="Due date" />
      </div>
    </div>
  </Dialog>
</template>
