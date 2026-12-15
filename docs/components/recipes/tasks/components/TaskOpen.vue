<script setup>
import { useOpenTask } from '../lib/openTask'

// The one open target of a row. A List row can't be a link and also hold the
// status and priority menus, so the row stays static and this button stretches
// over it. Everything with its own click comes after it and carries `relative`.
const props = defineProps({ task: { type: Object, required: true } })
const open = useOpenTask()
</script>

<template>
  <button
    type="button"
    class="absolute inset-0 sm:rounded-5"
    :aria-label="`Open #${task.id}: ${task.title}`"
    @click.stop="open(task)"
  />
</template>
