<template>
  <!-- A titled section of rows. `role="rowgroup"` gives assistive tech real
       group structure, and keeping the rows as siblings preserves the
       family's `list-row + list-row` divider adjacency *within* the group —
       something a raw <p> spliced between rows silently breaks. -->
  <div data-slot="list-group" role="rowgroup" :aria-label="ariaLabel">
    <div
      v-if="label || $slots.label || collapsible"
      data-slot="list-group-header"
      class="flex h-8 items-center text-sm-medium leading-tighter text-ink-gray-5"
      :class="sticky && 'sticky top-0 z-10 bg-surface-base'"
    >
      <button
        v-if="collapsible"
        type="button"
        class="flex h-full min-w-0 flex-1 items-center text-start"
        :aria-expanded="open"
        @click="open = !open"
      >
        <span
          data-slot="list-group-chevron"
          class="lucide-chevron-right size-4 shrink-0 text-ink-gray-5"
          :class="open && 'rotate-90'"
          aria-hidden="true"
        />
        <slot name="label">{{ label }}</slot>
        <span
          data-slot="list-group-count"
          class="ml-1.5 text-sm tabular-nums text-ink-gray-5"
        >
          {{ rowCount }}
        </span>
      </button>
      <slot v-else name="label">{{ label }}</slot>
    </div>
    <div
      v-if="collapsible"
      data-slot="list-group-rows"
      :data-state="open ? 'open' : 'closed'"
      :inert="!open"
      @transitionend.self="folding = false"
    >
      <div :class="(!open || folding) && 'overflow-hidden'">
        <slot />
      </div>
    </div>
    <slot v-else />
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowReactive, watch } from 'vue'
import { provideListGroupContext } from './list-context'
import type { ListGroupProps } from './types'

const props = defineProps<ListGroupProps>()

defineSlots<{
  /** The group's rows — `<ListRows>` or `<ListRow>` elements. */
  default?: () => unknown
  /** Replaces the group label. */
  label?: () => unknown
}>()

/** Whether a collapsible group shows its rows. Starts open. */
const open = defineModel<boolean>('open', { default: true })

const ariaLabel = computed(() => props.label || undefined)

// The rows clip only while they fold or stay folded; an open group leaves
// them unclipped so row focus rings and fills are never cut.
const folding = ref(false)
watch(open, () => {
  folding.value = !matchMedia('(prefers-reduced-motion: reduce)').matches
})

const rowCounts = shallowReactive(new Set<() => number>())
const rowCount = computed(() => {
  let total = 0
  for (const count of rowCounts) total += count()
  return total
})

provideListGroupContext({
  addRows(count) {
    rowCounts.add(count)
    onBeforeUnmount(() => rowCounts.delete(count))
  },
})
</script>
