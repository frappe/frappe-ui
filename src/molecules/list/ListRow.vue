<template>
  <!-- `custom` so this row's single click handler decides between toggle and
       navigate — with RouterLink's own handler in play, selection could not
       reliably preventDefault before it navigates. -->
  <RouterLink v-if="route" :to="route" custom v-slot="{ href, navigate }">
    <ListRowBase
      tag="a"
      :href="href"
      :value="value"
      :hoverable="hoverable"
      @click="onClick($event, navigate)"
    >
      <slot />
    </ListRowBase>
  </RouterLink>
  <ListRowBase
    v-else-if="href"
    tag="a"
    :href="safeHref(href)"
    :value="value"
    :hoverable="hoverable"
    @click="onClick"
  >
    <slot />
  </ListRowBase>
  <ListRowBase
    v-else
    :tag="isInteractive() ? 'button' : 'div'"
    :value="value"
    :hoverable="hoverable"
    @click="onClick"
  >
    <slot />
  </ListRowBase>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import {
  useInsideListRows,
  useListContext,
  useListGroupContext,
} from './list-context'
import ListRowBase from './ListRowBase.vue'
import { safeHref } from '../../utils/url-safety'
import type { ListRowProps } from './types'

const props = defineProps<ListRowProps>()

defineSlots<{
  /** The row's cells — `<ListCell>` elements, or feed content directly. */
  default?: () => unknown
}>()

const context = useListContext()

// A row that <ListRows> did not render counts itself in its group's header.
if (!useInsideListRows()) useListGroupContext()?.addRows(() => 1)

// A row is interactive — rendered as a button — when it has a click handler or
// when the list tracks an active row (clicking it sets active).
function isInteractive() {
  return Boolean(props.onClick) || Boolean(context?.activatable.value)
}

function onClick(event: MouseEvent, navigate?: (e?: MouseEvent) => void) {
  if (
    context?.selectable.value &&
    context.tapToggles.value &&
    props.value !== undefined
  ) {
    event.preventDefault()
    context.toggleSelection(props.value)
    return
  }
  // Activation is additive: it sets the active row but still lets the app's own
  // click handler / navigation run.
  if (context?.activatable.value && props.value !== undefined) {
    context.activate(props.value)
  }
  props.onClick?.(event)
  navigate?.(event)
}
</script>
