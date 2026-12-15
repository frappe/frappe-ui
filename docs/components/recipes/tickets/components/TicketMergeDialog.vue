<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Button, Dialog, FormControl, toast } from 'frappe-ui'
import { isOpenStatus, list, mergeTicket, tickets } from '../lib/tickets'

// Merge this ticket into another: its messages stay with the ticket it joins.
const open = defineModel('open', { type: Boolean, default: false })
const props = defineProps({ ticket: { type: Object, required: true } })
const router = useRouter()

const candidates = computed(() =>
  tickets
    .filter((t) => t.id !== props.ticket.id && isOpenStatus(t))
    .sort(
      (a, b) =>
        Number(b.contact.email === props.ticket.contact.email) -
        Number(a.contact.email === props.ticket.contact.email),
    )
    .slice(0, 12)
    .map((t) => ({ label: `#${t.id} · ${t.subject}`, value: t.id })),
)
const target = ref(null)
watch(open, (isOpen) => {
  if (isOpen) target.value = candidates.value[0]?.value ?? null
})

function merge() {
  if (!target.value) return
  const from = props.ticket.id
  const into = target.value
  open.value = false
  list.active = String(into)
  mergeTicket(from, into)
  toast.success(`#${from} merged into #${into}`)
  router.push(`/tickets/${into}`)
}
</script>

<template>
  <Dialog v-model:open="open" :title="`Merge #${ticket.id}`">
    <div class="space-y-4">
      <FormControl
        v-model="target"
        type="select"
        label="Merge into"
        :description="`Its messages move to the ticket you pick and #${ticket.id} closes.`"
        :options="candidates"
      />
      <div class="flex justify-end gap-2 pt-2">
        <Button label="Cancel" @click="open = false" />
        <Button
          variant="solid"
          theme="gray"
          label="Merge tickets"
          :disabled="!target"
          @click="merge"
        />
      </div>
    </div>
  </Dialog>
</template>
