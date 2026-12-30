<script setup>
import { computed } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { Button, Tooltip } from 'frappe-ui'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import {
  priorities,
  priorityColor,
  priorityIcon,
  statusIcon,
  taskStatuses,
} from '../lib/dealItems'

// Status or priority, changed from the row, as in the Tasks recipe. It sits
// above the row's stretched edit button (`relative`) and keeps its click from
// reaching it (`click.stop`).
const props = defineProps({
  task: { type: Object, required: true },
  field: { type: String, required: true },
})
const narrow = useMediaQuery('(max-width: 639px)')

const kinds = {
  status: {
    noun: 'Status',
    values: taskStatuses,
    icon: (v) => statusIcon[v],
    tint: () => 'text-ink-gray-6',
  },
  priority: {
    noun: 'Priority',
    values: priorities,
    icon: (v) => priorityIcon[v],
    tint: (v) => priorityColor[v],
  },
}
const kind = computed(() => kinds[props.field])
const value = computed(() => props.task[props.field])
const options = computed(() =>
  kind.value.values.map((v) => ({
    label: v,
    icon: kind.value.icon(v),
    selected: v === value.value,
    onClick: () => (props.task[props.field] = v),
  })),
)
</script>

<template>
  <span class="relative flex" @click.stop>
    <Tooltip :text="`Change ${field}`">
      <PhoneDropdown :options="options">
        <Button
          variant="ghost"
          :size="narrow ? 'lg' : undefined"
          :aria-label="`${kind.noun}: ${value}`"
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
