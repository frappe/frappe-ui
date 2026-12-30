<script setup>
import { computed, nextTick, ref } from 'vue'
import { Button, Checkbox, Progress, TextInput } from 'frappe-ui'
import { checklistDone } from '../lib/tasks'

const props = defineProps({
  task: { type: Object, required: true },
})

const value = computed(() =>
  props.task.checklist.length
    ? (checklistDone(props.task) / props.task.checklist.length) * 100
    : 0,
)

// Open items first; done items sink to the bottom.
const sorted = computed(() => [
  ...props.task.checklist.filter((item) => !item.done),
  ...props.task.checklist.filter((item) => item.done),
])

// "Add item" is a button that opens the field.
const root = ref(null)
const adding = ref(false)
const draft = ref('')
let seq = 0

async function startAdding() {
  adding.value = true
  await nextTick()
  const input = root.value?.querySelector('input[aria-label="Add item"]')
  input?.focus()
  input?.scrollIntoView({ block: 'nearest' })
}

function addItem() {
  const text = draft.value.trim()
  if (!text) return
  props.task.checklist.push({ id: `new-${seq++}`, text, done: false })
  draft.value = ''
}
function cancelAdding() {
  draft.value = ''
  adding.value = false
}
function stopAdding() {
  if (!draft.value.trim()) adding.value = false
}
</script>

<template>
  <section ref="root">
    <h2 class="mb-2 text-base-semibold text-ink-gray-8">
      Checklist
      <span v-if="task.checklist.length" class="ml-1 text-ink-gray-5">
        {{ checklistDone(task) }} of {{ task.checklist.length }}
      </span>
    </h2>
    <!-- On a phone the rail's Checklist card is dropped; the bar lives here. -->
    <Progress
      v-if="task.checklist.length"
      class="mb-3 sm:hidden"
      size="md"
      label=""
      :value="value"
    />
    <ul>
      <li
        v-for="item in sorted"
        :key="item.id"
        class="flex min-h-8 items-center"
      >
        <Checkbox
          :model-value="item.done"
          @update:model-value="item.done = $event"
        >
          <template #label>
            <span
              class="text-p-base"
              :class="
                item.done ? 'text-ink-gray-5 line-through' : 'text-ink-gray-8'
              "
            >
              {{ item.text }}
            </span>
          </template>
        </Checkbox>
      </li>
    </ul>
    <TextInput
      v-if="adding"
      v-model="draft"
      variant="ghost"
      placeholder="Add item"
      aria-label="Add item"
      class="mt-0.5 -ml-2.5"
      @keydown.enter.prevent="addItem"
      @keydown.esc.prevent="cancelAdding"
      @blur="stopAdding"
    >
      <template #prefix>
        <span class="lucide-plus size-4 text-ink-gray-5" aria-hidden="true" />
      </template>
    </TextInput>
    <Button
      v-else
      variant="ghost"
      size="sm"
      label="Add item"
      icon-left="lucide-plus"
      class="mt-0.5 -ml-2.5"
      @click="startAdding"
    />
  </section>
</template>
