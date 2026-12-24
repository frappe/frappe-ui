<script setup>
import { computed } from 'vue'
import { Button, Tooltip } from 'frappe-ui'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import {
  logEvent,
  priorities,
  priorityColor,
  priorityIcon,
  statusIcon,
  statusLabel,
  statuses,
} from '../lib/tasks'

// Status or priority, changed from the row. It is a sibling of the row's open
// button, never inside it, so `relative` lifts it above that button and
// `click.stop` keeps its click from toggling the row's checkbox.
const props = defineProps({
  task: { type: Object, required: true },
  field: { type: String, required: true },
})

const kinds = {
  status: {
    noun: 'Status',
    values: statuses,
    icon: (v) => statusIcon[v],
    tint: () => 'text-ink-gray-6',
    text: statusLabel,
  },
  priority: {
    noun: 'Priority',
    values: priorities,
    icon: (v) => priorityIcon[v],
    tint: (v) => priorityColor[v],
    text: (v) => v,
  },
}
const kind = computed(() => kinds[props.field])
const value = computed(() => props.task[props.field])

function set(next) {
  if (next === value.value) return
  props.task[props.field] = next
  logEvent(props.task, props.field, next)
}
const options = computed(() =>
  kind.value.values.map((v) => ({
    label: kind.value.text(v),
    icon: kind.value.icon(v),
    selected: v === value.value,
    onClick: () => set(v),
  })),
)
</script>

<template>
  <span class="relative flex" @click.stop>
    <Tooltip :text="`Change ${field}`">
      <PhoneDropdown :options="options">
        <Button
          variant="ghost"
          :aria-label="`${kind.noun}: ${kind.text(value)}`"
        >
          <template #icon>
            <span
              class="size-4"
              :class="[kind.icon(value), kind.tint(value)]"
              aria-hidden="true"
            />
          </template>
        </Button>
      </PhoneDropdown>
    </Tooltip>
  </span>
</template>
