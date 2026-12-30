<script setup>
import { computed } from 'vue'
import { Badge } from 'frappe-ui'
import { slaOf } from '../lib/tickets'

// One badge for the ticket's next deadline. Nothing once it is resolved.
const props = defineProps({ ticket: { type: Object, required: true } })
const sla = computed(() => slaOf(props.ticket))
</script>

<template>
  <Badge v-if="sla" :theme="sla.theme" variant="subtle" :label="sla.label">
    <template #prefix>
      <span class="size-3" :class="sla.icon" aria-hidden="true" />
    </template>
  </Badge>
</template>
