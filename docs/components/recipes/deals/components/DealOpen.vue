<script setup>
import { toRef, useTemplateRef } from 'vue'
import { useRowPress } from '../../shell/phoneSelect'
import { list } from '../lib/deals'
import { useOpenDeal } from '../lib/openDeal'

// The one open target of a row: the row stays static and this button stretches over it, with
// the checkbox drawn after it. On a phone there is no checkbox until you press and hold the row,
// and a tap toggles it while selecting.
const props = defineProps({ deal: { type: Object, required: true } })
const open = useOpenDeal('List')
const button = useTemplateRef('button')
const onClick = useRowPress(
  button,
  toRef(list, 'selection'),
  () => String(props.deal.id),
  () => open(props.deal),
)
</script>

<template>
  <button
    ref="button"
    type="button"
    class="absolute inset-0 select-none sm:rounded-5"
    :aria-label="`Open ${deal.org}`"
    @click.stop="onClick"
  />
</template>
