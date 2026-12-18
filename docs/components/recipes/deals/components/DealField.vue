<script setup>
import { computed, nextTick, ref } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { Avatar, Button, TextInput } from 'frappe-ui'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import {
  employeeBands,
  fmtDate,
  industries,
  money,
  ownerKeys,
  owners,
  setField,
  setOwner,
  territories,
} from '../lib/deals'

// One editable property of a deal: a button that shows the value and turns into
// its editor when pressed. Text, numbers and dates edit in place (Enter or
// leaving the field saves, Esc cancels); the rest open a menu. An empty value
// reads as the action that fills it.
const props = defineProps({
  deal: { type: Object, required: true },
  field: { type: String, required: true },
})

// frappe-ui gap: a Button always centres its content, and there is no prop to
// left-align it. `[button&]:` out-ranks the Button's own `justify-center`
// without !important.
const fit = 'w-full [button&]:justify-start'
const narrow = useMediaQuery('(max-width: 639px)')
const size = computed(() => (narrow.value ? 'lg' : 'sm'))

// kind: how it edits. show: how a value reads. parse: what the editor returns.
const config = {
  amount: {
    label: 'Amount',
    kind: 'number',
    show: (v) => (v ? money(v) : ''),
    plain: (v) => String(v ?? ''),
  },
  probability: {
    label: 'Probability',
    kind: 'number',
    show: (v) => (v === '' || v == null ? '' : `${v}%`),
    plain: (v) => String(v ?? ''),
  },
  close: { label: 'Close date', kind: 'date', show: fmtDate, plain: (v) => v },
  nextStep: {
    label: 'Next step',
    kind: 'text',
    show: (v) => v,
    plain: (v) => v,
  },
  org: { label: 'Organization', kind: 'text', show: (v) => v, plain: (v) => v },
  website: { label: 'Website', kind: 'text', show: (v) => v, plain: (v) => v },
  revenue: {
    label: 'Annual revenue',
    kind: 'number',
    show: (v) => (v ? money(v) : ''),
    plain: (v) => String(v ?? ''),
  },
  territory: { label: 'Territory', kind: 'menu', choices: territories },
  industry: { label: 'Industry', kind: 'menu', choices: industries },
  employees: {
    label: 'No. of employees',
    kind: 'menu',
    choices: employeeBands,
  },
  owner: { label: 'Owner', kind: 'owner' },
}
const cfg = computed(() => config[props.field])
const value = computed(() => props.deal[props.field])
const text = computed(() => cfg.value.show?.(value.value) ?? '')

const editing = ref(false)
const draft = ref('')
const root = ref(null)
async function start() {
  draft.value = cfg.value.plain(value.value)
  editing.value = true
  await nextTick()
  root.value?.querySelector('input')?.focus()
}
function commit() {
  if (!editing.value) return
  editing.value = false
  const { kind, label, show } = cfg.value
  const next =
    kind === 'number'
      ? draft.value === ''
        ? ''
        : Number(draft.value)
      : draft.value.trim()
  if (kind === 'number' && Number.isNaN(next)) return
  setField(props.deal, props.field, label, next, show)
}
function cancel() {
  editing.value = false
}

const menuOptions = computed(() =>
  cfg.value.choices?.map((choice) => ({
    label: choice,
    selected: value.value === choice,
    onClick: () => setField(props.deal, props.field, cfg.value.label, choice),
  })),
)
const ownerOptions = computed(() =>
  ownerKeys.map((key) => ({
    label: owners[key].name,
    selected: props.deal.owner === key,
    onClick: () => setOwner(props.deal, key),
  })),
)
</script>

<template>
  <PhoneDropdown v-if="cfg.kind === 'owner'" :options="ownerOptions">
    <Button
      variant="ghost"
      :size="size"
      :class="fit"
      :aria-label="`Owner: ${owners[deal.owner].name}`"
    >
      <template #prefix>
        <Avatar
          :image="owners[deal.owner].image"
          :label="owners[deal.owner].name"
          size="xs"
        />
      </template>
      <span class="truncate">{{ owners[deal.owner].name }}</span>
    </Button>
  </PhoneDropdown>

  <PhoneDropdown v-else-if="cfg.kind === 'menu'" :options="menuOptions">
    <Button
      variant="ghost"
      :size="size"
      :class="fit"
      :aria-label="`${cfg.label}: ${value || 'none'}`"
    >
      <span v-if="value" class="truncate">{{ value }}</span>
      <span v-else class="text-ink-gray-5"
        >Add {{ cfg.label.toLowerCase() }}</span
      >
    </Button>
  </PhoneDropdown>

  <!-- Text, number and date: the value, or its editor. -->
  <div
    v-else-if="editing"
    ref="root"
    @keydown.enter.prevent="commit"
    @keydown.esc.stop="cancel"
    @focusout="commit"
  >
    <TextInput
      v-model="draft"
      :type="
        cfg.kind === 'date' ? 'date' : cfg.kind === 'number' ? 'number' : 'text'
      "
      :size="size"
      :aria-label="cfg.label"
    />
  </div>
  <Button
    v-else
    variant="ghost"
    :size="size"
    :class="fit"
    :aria-label="`${cfg.label}: ${text || 'none'}`"
    @click="start"
  >
    <span v-if="text" class="truncate">{{ text }}</span>
    <span v-else class="text-ink-gray-5"
      >Add {{ cfg.label.toLowerCase() }}</span
    >
  </Button>
</template>
