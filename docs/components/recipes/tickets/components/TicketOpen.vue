<script setup>
import { useOpenTicket } from '../lib/openTicket'

// The one open target of a row. A List row that holds a checkbox cannot also be
// a link, so the row stays static and this button stretches over it. The
// checkbox is drawn after it, so it sits on top and is the only way to select.
const props = defineProps({ ticket: { type: Object, required: true } })
const open = useOpenTicket()
</script>

<template>
  <button
    type="button"
    class="absolute inset-0 sm:rounded-5"
    :aria-label="`Open #${ticket.id}: ${ticket.subject}`"
    @click.stop="open(ticket)"
  />
</template>
