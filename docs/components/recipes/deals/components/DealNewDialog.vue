<script setup>
import { ref } from 'vue'
import { BottomSheet, Button, Dialog, FormControl, toast } from 'frappe-ui'
import { usePhone } from '../../shell/phone'
import { createDeal, statuses } from '../lib/deals'

// A deal needs an organization; the amount and the stage can follow.
const open = defineModel('open', { type: Boolean, default: false })
// A phone gets a sheet where a desktop gets a dialog; the form is the same.
const phone = usePhone()
const form = ref({ org: '', amount: '', status: 'Qualification' })

function create() {
  if (!form.value.org.trim()) return
  createDeal(form.value)
  toast.success('Deal created')
  open.value = false
  form.value = { org: '', amount: '', status: 'Qualification' }
}
</script>

<template>
  <component
    :is="phone ? BottomSheet : Dialog"
    v-model:open="open"
    title="New deal"
  >
    <div class="space-y-4" :class="phone && 'px-4 pb-6'">
      <FormControl v-model="form.org" label="Organization" required />
      <FormControl v-model="form.amount" label="Amount" type="number" />
      <FormControl
        v-model="form.status"
        type="select"
        label="Status"
        :options="statuses.map((s) => ({ label: s, value: s }))"
      />
      <div class="flex justify-end gap-2 pt-2">
        <Button label="Cancel" @click="open = false" />
        <Button
          variant="solid"
          theme="gray"
          label="Create"
          :disabled="!form.org.trim()"
          @click="create"
        />
      </div>
    </div>
  </component>
</template>
