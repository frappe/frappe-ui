<script setup>
import { computed } from 'vue'
import { Button } from 'frappe-ui'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import { setStatus, statusDot, statusIcon, statuses } from '../lib/deals'

// The deal's status as a button that opens its stages. On a phone the header has no room for a
// label as long as "Ready to Close", so the button sits under the deal's name.
const props = defineProps({ deal: { type: Object, required: true } })
const options = computed(() =>
  statuses.map((status) => ({
    label: status,
    icon: statusIcon[status],
    selected: props.deal.status === status,
    onClick: () => setStatus(props.deal, status),
  })),
)
</script>

<template>
  <PhoneDropdown :options="options" title="Status" align="start">
    <Button
      variant="subtle"
      :label="deal.status"
      icon-right="lucide-chevron-down"
      :aria-label="`Status: ${deal.status}`"
    >
      <template #prefix>
        <span
          class="size-2 rounded-full"
          :class="statusDot[deal.status]"
          aria-hidden="true"
        />
      </template>
    </Button>
  </PhoneDropdown>
</template>
