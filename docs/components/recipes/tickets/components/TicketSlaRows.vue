<script setup>
import { computed } from 'vue'
import { HoverCard } from 'frappe-ui'
import { exactTime, policyOf, slaRows, slaToneClass } from '../lib/tickets'

// The two SLA clocks as label and value rows. Each value opens a HoverCard with
// the exact due time and the policy it comes from.
const props = defineProps({ ticket: { type: Object, required: true } })

const sla = computed(() => slaRows(props.ticket))
const policy = computed(() => policyOf(props.ticket))
const clocks = computed(() => [
  {
    key: 'first',
    label: 'First response',
    row: sla.value.first,
    due: props.ticket.frDue,
    target: policy.value.first,
  },
  {
    key: 'resolution',
    label: 'Resolution',
    row: sla.value.resolution,
    due: props.ticket.resDue,
    target: policy.value.resolve,
  },
])
</script>

<template>
  <dl
    class="-mx-2 grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-y-1 max-sm:gap-y-0"
  >
    <template v-for="clock in clocks" :key="clock.key">
      <dt class="pl-2 text-base text-ink-gray-5 max-sm:py-2.5">
        {{ clock.label }}
      </dt>
      <dd class="min-w-0">
        <HoverCard>
          <template #trigger>
            <span
              class="flex h-7 w-fit cursor-default max-sm:h-10 items-center px-2 text-base tabular-nums"
              :class="slaToneClass[clock.row.tone]"
              tabindex="0"
            >
              {{ clock.row.text }}
            </span>
          </template>
          <div class="w-64 space-y-1 p-3 text-sm">
            <div class="text-base-medium text-ink-gray-8">
              {{ clock.label }}
            </div>
            <div v-if="clock.row.minutes !== null" class="text-ink-gray-7">
              Due {{ exactTime(clock.due) }}
            </div>
            <div
              v-else-if="clock.row.tone === 'paused'"
              class="text-ink-gray-7"
            >
              The clock is paused while we wait for the customer.
            </div>
            <div v-else class="text-ink-gray-7">Target was met.</div>
            <div class="text-ink-gray-5">
              {{ policy.name }} policy: {{ clock.target }} for
              {{ ticket.priority }} priority.
            </div>
          </div>
        </HoverCard>
      </dd>
    </template>
  </dl>
</template>
