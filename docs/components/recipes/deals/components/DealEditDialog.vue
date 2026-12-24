<script setup>
import { computed, ref, watch } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { Button, Dialog, FormControl, KeyboardShortcut, toast } from 'frappe-ui'
import {
  employeeBands,
  industries,
  money,
  ownerKeys,
  owners,
  setField,
  setOwner,
  territories,
} from '../lib/deals'

// Edits every field of a section in one form. Saving goes through the same
// setters as click-to-edit, so each changed field logs its own timeline event
// and an unchanged field logs nothing.
const props = defineProps({
  deal: { type: Object, required: true },
  kind: { type: String, required: true }, // 'deal' | 'organization'
})
const open = defineModel('open', { type: Boolean, default: false })

const narrow = useMediaQuery('(max-width: 639px)')
const size = computed(() => (narrow.value ? 'lg' : 'sm'))

const choices = (list) => list.map((v) => ({ label: v, value: v }))
const percent = (v) => (v === '' || v == null ? '' : `${v}%`)
const dollars = (v) => (v ? money(v) : '')

// type: how the control reads. number fields hold a number or ''.
const sections = {
  deal: {
    title: 'Edit deal',
    done: 'Deal updated',
    fields: [
      { key: 'amount', label: 'Amount', type: 'number', show: dollars },
      {
        key: 'probability',
        label: 'Probability (%)',
        type: 'number',
        show: percent,
        name: 'Probability',
      },
      {
        key: 'close',
        label: 'Close date',
        type: 'date',
        name: 'Close date',
        show: (v) => v,
      },
      {
        key: 'nextStep',
        label: 'Next step',
        type: 'textarea',
        name: 'Next step',
        show: (v) => v,
      },
      {
        key: 'owner',
        label: 'Owner',
        type: 'select',
        options: ownerKeys.map((k) => ({ label: owners[k].name, value: k })),
      },
    ],
  },
  organization: {
    title: 'Edit organization',
    done: 'Organization updated',
    fields: [
      {
        key: 'org',
        label: 'Organization',
        type: 'textarea',
        name: 'Organization',
        show: (v) => v,
      },
      {
        key: 'website',
        label: 'Website',
        type: 'text',
        name: 'Website',
        show: (v) => v,
      },
      {
        key: 'territory',
        label: 'Territory',
        type: 'select',
        name: 'Territory',
        options: choices(territories),
      },
      {
        key: 'industry',
        label: 'Industry',
        type: 'select',
        name: 'Industry',
        options: choices(industries),
      },
      {
        key: 'employees',
        label: 'Employees',
        type: 'select',
        name: 'No. of employees',
        options: choices(employeeBands),
      },
      {
        key: 'revenue',
        label: 'Revenue',
        type: 'number',
        name: 'Annual revenue',
        show: dollars,
      },
    ],
  },
}
const section = computed(() => sections[props.kind])

const draft = ref({})
const snapshot = () =>
  Object.fromEntries(
    section.value.fields.map((f) => [f.key, props.deal[f.key] ?? '']),
  )
watch(open, (isOpen) => {
  if (isOpen) draft.value = snapshot()
})

const normal = (f, v) => {
  if (f.type === 'number') return v === '' || v == null ? '' : Number(v)
  return typeof v === 'string' ? v.trim() : v
}
const changed = computed(() =>
  section.value.fields.filter(
    (f) => normal(f, draft.value[f.key]) !== (props.deal[f.key] ?? ''),
  ),
)
const invalid = computed(() =>
  section.value.fields.some(
    (f) => f.type === 'number' && Number.isNaN(normal(f, draft.value[f.key])),
  ),
)
const canSave = computed(() => changed.value.length > 0 && !invalid.value)

function save() {
  if (!canSave.value) return
  for (const f of changed.value) {
    const next = normal(f, draft.value[f.key])
    if (f.key === 'owner') setOwner(props.deal, next)
    else setField(props.deal, f.key, f.name ?? f.label, next, f.show)
  }
  open.value = false
  toast.success(section.value.done)
}
</script>

<template>
  <Dialog v-model:open="open" :title="section.title">
    <form
      class="space-y-4"
      @submit.prevent="save"
      @keydown.meta.enter.prevent="save"
      @keydown.ctrl.enter.prevent="save"
    >
      <FormControl
        v-for="f in section.fields"
        :key="f.key"
        v-model="draft[f.key]"
        :type="f.type"
        :label="f.label"
        :options="f.options"
        :size="size"
        :rows="f.type === 'textarea' ? 2 : undefined"
      />
    </form>
    <template #actions>
      <div class="flex justify-end gap-2">
        <Button label="Cancel" :size="size" @click="open = false" />
        <Button
          variant="solid"
          theme="gray"
          label="Save"
          :size="size"
          :disabled="!canSave"
          @click="save"
        >
          <template #suffix>
            <KeyboardShortcut v-if="!narrow" combo="Mod+Enter" />
          </template>
        </Button>
      </div>
    </template>
  </Dialog>
</template>
