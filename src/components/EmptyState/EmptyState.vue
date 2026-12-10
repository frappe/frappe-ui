<template>
  <div
    data-slot="empty-state"
    :data-variant="variant"
    class="px-6 py-10 text-center"
    :class="
      variant === 'outline' &&
      'rounded-6 border border-dashed border-outline-gray-2'
    "
  >
    <span
      v-if="hasIcon"
      data-slot="icon"
      class="mx-auto mb-3 grid size-9 place-items-center rounded-full bg-surface-gray-2 text-ink-gray-5"
      aria-hidden="true"
    >
      <slot name="icon">
        <Icon :icon="props.icon" class="size-4.5 text-base" />
      </slot>
    </span>
    <p data-slot="title" class="text-p-base-medium text-ink-gray-8">
      {{ props.title }}
    </p>
    <p
      v-if="props.description"
      data-slot="description"
      class="mx-auto mt-1 max-w-sm text-p-sm text-ink-gray-5"
    >
      {{ props.description }}
    </p>
    <div
      v-if="$slots.actions"
      data-slot="actions"
      class="mt-4 flex flex-wrap items-center justify-center gap-2"
    >
      <slot name="actions" />
    </div>
  </div>
</template>

<script lang="ts" setup>
import { computed, useSlots, watchEffect } from 'vue'
import Icon from '../Icon/Icon.vue'
import {
  isEmojiIconString,
  isLucideIconString,
  warnUnsupportedIconString,
} from '../../utils/iconString'
import type { EmptyStateProps, EmptyStateSlots } from './types'

const props = withDefaults(defineProps<EmptyStateProps>(), {
  variant: 'outline',
})

defineSlots<EmptyStateSlots>()
const slots = useSlots()

// An unsupported string never reaches Icon (no circle is drawn for it), so
// warn here instead.
watchEffect(() => {
  warnUnsupportedIconString('EmptyState', 'icon', props.icon)
})

// The circle shows only for something Icon can draw, or for the #icon slot.
const hasIcon = computed(() => {
  if (slots.icon) return true
  if (typeof props.icon === 'string')
    return isLucideIconString(props.icon) || isEmojiIconString(props.icon)
  return Boolean(props.icon)
})
</script>
