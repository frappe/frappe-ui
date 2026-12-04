<template>
  <div role="group" data-slot="button-group" class="inline-flex isolate">
    <slot />
  </div>
</template>

<script setup lang="ts">
import type { ButtonGroupSlots } from './types'

defineSlots<ButtonGroupSlots>()
</script>

<style>
/*
  A visual join only. Each child keeps its own focus, click and name.

  An item is a direct child. Its face is the item itself when it is a button
  or link, else the first button or link inside it (DatePicker wraps its
  trigger in a div). Items overlap by 1px. A face with its own border
  (outline, disabled, pressed) shares that border with its neighbour. A face
  without one gets a 1px start border in the page color, which reads as a 1px
  gap. Either way, switching variants moves nothing. The hovered or focused
  item is raised, so its border and the gray focus ring draw on top. Logical
  properties keep the join right in RTL.
*/
[data-slot='button-group'] > * {
  position: relative;
}
[data-slot='button-group'] > :is(:hover, :focus-within) {
  z-index: 1;
}
[data-slot='button-group'] > :not(:first-child) {
  margin-inline-start: -1px;
}
[data-slot='button-group'] > :not(:first-child):is(button, a),
[data-slot='button-group'] > :not(:first-child):not(button, a) :is(button, a) {
  border-start-start-radius: 0;
  border-end-start-radius: 0;
}
[data-slot='button-group'] > :not(:last-child):is(button, a),
[data-slot='button-group'] > :not(:last-child):not(button, a) :is(button, a) {
  border-start-end-radius: 0;
  border-end-end-radius: 0;
}
[data-slot='button-group'] > :not(:first-child):is(button, a):not(.border),
[data-slot='button-group']
  > :not(:first-child):not(button, a)
  :is(button, a):not(.border) {
  border-inline-start: 1px solid var(--surface-base);
}
</style>
