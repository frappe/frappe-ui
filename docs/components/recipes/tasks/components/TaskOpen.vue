<script setup>
import { toRef, useTemplateRef } from 'vue'
import { useRowPress } from '../../shell/phoneSelect'
import { useOpenTask } from '../lib/openTask'
import { list } from '../lib/tasks'

// The one open target of a row. A List row can't be a link and also hold the
// status and priority menus, so the row stays static and this button stretches
// over it. Everything with its own click comes after it and carries `relative`.
// On a phone there is no checkbox until you press and hold the row, and a tap
// toggles it while selecting.
const props = defineProps({ task: { type: Object, required: true } })
const open = useOpenTask()
const button = useTemplateRef('button')
const onClick = useRowPress(
  button,
  toRef(list, 'selection'),
  () => String(props.task.id),
  () => open(props.task),
)
</script>

<template>
  <button
    ref="button"
    type="button"
    class="absolute inset-0 select-none sm:rounded-5"
    :aria-label="`Open #${task.id}: ${task.title}`"
    @click.stop="onClick"
  />
</template>
