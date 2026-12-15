<script setup>
import { toRef, useTemplateRef } from 'vue'
import { useRowPress } from '../../shell/phoneSelect'
import { useOpenTicket } from '../lib/openTicket'
import { list } from '../lib/tickets'

// The one open target of a row. A List row that holds a checkbox cannot also be
// a link, so the row stays static and this button stretches over it. The
// checkbox is drawn after it, so it sits on top and is the only way to select.
// On a phone there is no checkbox until you press and hold the row, and a tap
// toggles it while selecting.
const props = defineProps({ ticket: { type: Object, required: true } })
const open = useOpenTicket()
const button = useTemplateRef('button')
const onClick = useRowPress(
  button,
  toRef(list, 'selection'),
  () => String(props.ticket.id),
  () => open(props.ticket),
)
</script>

<template>
  <button
    ref="button"
    type="button"
    class="absolute inset-0 select-none sm:rounded-5"
    :aria-label="`Open #${ticket.id}: ${ticket.subject}`"
    @click.stop="onClick"
  />
</template>
