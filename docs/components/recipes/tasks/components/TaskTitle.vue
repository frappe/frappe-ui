<script setup>
import { nextTick, ref } from 'vue'
import { Button, Textarea } from 'frappe-ui'

// frappe-ui has no inline-edit field. The title reads as a heading and turns
// into a Textarea on click or Enter; Enter or blur saves, Esc cancels.
const props = defineProps({
  modelValue: { type: String, required: true },
})
const emit = defineEmits(['update:modelValue'])

const editing = ref(false)
const draft = ref('')
const field = ref(null)

async function start() {
  draft.value = props.modelValue
  editing.value = true
  await nextTick()
  field.value?.focus()
}
function save() {
  if (!editing.value) return
  editing.value = false
  const next = draft.value.trim()
  if (next && next !== props.modelValue) emit('update:modelValue', next)
}
function cancel() {
  editing.value = false
}
// Rows follow the text so a long title is never clipped while editing.
const rows = () => Math.max(2, Math.ceil(draft.value.length / 60))
</script>

<template>
  <Textarea
    v-if="editing"
    ref="field"
    v-model="draft"
    variant="outline"
    size="md"
    :rows="rows()"
    aria-label="Task title"
    @keydown.enter.prevent="save"
    @keydown.esc.stop.prevent="cancel"
    @blur="save"
  />
  <h1 v-else>
    <!-- A Button, so it has frappe-ui's hover and focus. It only wears the
         heading's type and wraps a long title instead of truncating it. -->
    <Button
      variant="ghost"
      class="-my-1 -ml-2 w-full whitespace-normal py-1 text-left [button&]:h-auto [button&]:justify-start [button&]:text-2xl-semibold"
      @click="start"
    >
      <span class="whitespace-normal text-left leading-snug">{{
        modelValue
      }}</span>
    </Button>
  </h1>
</template>
