<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { Dialog, FormControl, toast } from 'frappe-ui'
import { addNote } from '../lib/deals'
import { plainText } from '../lib/dealItems'

// A note, to read or edit, or a new one. The fields are the note itself: change
// them and press Save. A note saved as HTML comes in as plain text.
const open = defineModel('open', { type: Boolean, default: false })
const props = defineProps({
  deal: { type: Object, required: true },
  note: { type: Object, default: null },
})

const form = reactive({ title: '', content: '' })
const error = ref('')

watch(open, (isOpen) => {
  if (!isOpen) return
  form.title = props.note?.title ?? ''
  form.content = props.note ? plainText(props.note.content) : ''
  error.value = ''
})

function save() {
  const title = form.title.trim()
  if (!title) {
    error.value = 'Give the note a title'
    return false
  }
  if (props.note) {
    props.note.title = title
    props.note.content = form.content.trim()
    toast.success('Note saved')
  } else {
    addNote(props.deal, title, form.content)
    toast.success('Note added')
  }
  open.value = false
  return true
}

const actions = computed(() => [
  {
    label: props.note ? 'Save' : 'Create note',
    variant: 'solid',
    theme: 'gray',
    onClick: save,
  },
])
</script>

<template>
  <Dialog
    v-model:open="open"
    :title="note ? 'Note' : 'New note'"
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
        v-model="form.content"
        type="textarea"
        label="Note"
        :rows="8"
      />
    </div>
  </Dialog>
</template>
