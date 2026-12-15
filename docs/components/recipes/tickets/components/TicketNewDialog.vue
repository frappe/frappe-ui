<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Button, Dialog, FormControl, toast } from 'frappe-ui'
import { createTicket, list, priorities, teams } from '../lib/tickets'

// New ticket: who it's from, what it's about, and where it goes.
const open = defineModel('open', { type: Boolean, default: false })
const router = useRouter()

const blank = () => ({
  subject: '',
  email: '',
  priority: 'Medium',
  team: 'Product',
  description: '',
})
const form = ref(blank())
watch(open, (isOpen) => {
  if (isOpen) form.value = blank()
})

const valid = () =>
  form.value.subject.trim() && /\S+@\S+/.test(form.value.email)

function create() {
  if (!valid()) return
  const id = createTicket(form.value)
  open.value = false
  list.active = String(id)
  list.origin = 'list'
  toast.success(`Ticket #${id} created`)
  router.push(`/tickets/${id}`)
}
</script>

<template>
  <Dialog v-model:open="open" title="New ticket">
    <div
      class="space-y-4"
      @keydown.meta.enter.prevent="create"
      @keydown.ctrl.enter.prevent="create"
    >
      <FormControl v-model="form.subject" label="Subject" required />
      <FormControl
        v-model="form.email"
        label="Customer email"
        type="email"
        required
      />
      <div class="grid grid-cols-2 gap-4">
        <FormControl
          v-model="form.priority"
          type="select"
          label="Priority"
          :options="priorities.map((p) => ({ label: p, value: p }))"
        />
        <FormControl
          v-model="form.team"
          type="select"
          label="Team"
          :options="teams.map((p) => ({ label: p, value: p }))"
        />
      </div>
      <FormControl
        v-model="form.description"
        type="textarea"
        label="Description"
        :rows="4"
      />
      <div class="flex justify-end gap-2 pt-2">
        <Button label="Cancel" @click="open = false" />
        <Button
          variant="solid"
          theme="gray"
          label="Create ticket"
          :disabled="!valid()"
          @click="create"
        />
      </div>
    </div>
  </Dialog>
</template>
