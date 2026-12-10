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
        <span v-if="lucideIcon" class="size-4.5" :class="props.icon" />
        <component
          :is="props.icon"
          v-else-if="componentIcon"
          class="size-4.5"
        />
        <span v-else class="text-p-base">{{ props.icon }}</span>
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
import {
  isLucideIconString,
  warnUnsupportedIconString,
} from '../../utils/iconString'
import type { EmptyStateProps, EmptyStateSlots } from './types'

const props = withDefaults(defineProps<EmptyStateProps>(), {
  variant: 'outline',
})

defineSlots<EmptyStateSlots>()
const slots = useSlots()

watchEffect(() => {
  if (typeof props.icon === 'string') {
    warnUnsupportedIconString('EmptyState', 'icon', props.icon)
  }
})

const hasIcon = computed(() => Boolean(props.icon || slots.icon))
const lucideIcon = computed(() => isLucideIconString(props.icon))
// A non-lucide string is an emoji (or an unsupported name, which warns above).
const componentIcon = computed(
  () => props.icon && typeof props.icon !== 'string',
)
</script>
