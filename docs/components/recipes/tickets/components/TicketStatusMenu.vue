<script setup>
import { computed } from 'vue'
import { Button } from 'frappe-ui'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import { setStatus, statusDot, statusIcon, statuses } from '../lib/tickets'

// The ticket's status as a button that opens its statuses. On a phone the header has no room for
// the label, so the button sits under the subject.
const props = defineProps({ ticket: { type: Object, required: true } })
const options = computed(() =>
  statuses.map((status) => ({
    label: status,
    icon: statusIcon[status],
    selected: props.ticket.status === status,
    onClick: () => setStatus(props.ticket, status),
  })),
)
</script>

<template>
  <PhoneDropdown :options="options" title="Status" align="start">
    <Button
      variant="subtle"
      :label="ticket.status"
      icon-right="lucide-chevron-down"
      :aria-label="`Status: ${ticket.status}`"
    >
      <template #prefix>
        <span
          class="size-2 rounded-full"
          :class="statusDot[ticket.status]"
          aria-hidden="true"
        />
      </template>
    </Button>
  </PhoneDropdown>
</template>
