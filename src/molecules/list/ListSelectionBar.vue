<template>
  <!-- A zero-height sticky anchor at the end of the list: it rides the bottom
       of the scroll area while the list runs past it, and sits under the last
       row when the list is shorter. The bar hangs above it, over the rows. -->
  <div ref="anchor" data-slot="list-selection-bar" class="sticky bottom-0 h-0">
    <Transition
      enter-active-class="transition duration-150 ease-out motion-reduce:transition-none"
      leave-active-class="transition duration-100 ease-in motion-reduce:transition-none"
      enter-from-class="translate-y-2 opacity-0"
      leave-to-class="translate-y-2 opacity-0"
    >
      <div
        v-if="count"
        class="pointer-events-none absolute inset-x-3 bottom-4 flex justify-center sm:inset-x-0"
      >
        <div
          role="toolbar"
          aria-label="Selected rows"
          class="pointer-events-auto flex max-w-full items-center gap-1 rounded-4 bg-surface-elevation-2 p-1 shadow-xl max-sm:w-full"
        >
          <span
            class="shrink-0 px-2 text-base-medium tabular-nums text-ink-gray-8"
            aria-live="polite"
          >
            {{ count }} selected
          </span>
          <!-- Only the middle scrolls when space runs out, so the count and
               the clear button always stay in view. Its padding, cancelled
               by the margin, leaves room for the buttons' focus rings. -->
          <div
            class="-m-1 flex min-w-0 flex-1 items-center gap-1 overflow-x-auto p-1"
          >
            <Button
              v-if="total !== undefined && count < total"
              class="shrink-0"
              :class="headerCoversAll && 'max-sm:hidden'"
              variant="ghost"
              @click="emit('select-all')"
            >
              Select all {{ total }}
            </Button>
            <slot name="actions" />
          </div>
          <Button
            class="shrink-0"
            variant="ghost"
            icon="lucide-x"
            label="Clear selection"
            tooltip="Clear selection"
            @click="clear"
          />
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { useEventListener } from '@vueuse/core'
import Button from '../../components/Button/Button.vue'
import { useListContext } from './list-context'
import type { ListSelectionBarProps } from './types'

const props = defineProps<ListSelectionBarProps>()

const emit = defineEmits<{
  /** "Select all" was clicked. Select every row, loaded or not. */
  'select-all': []
}>()

defineSlots<{
  /** Bulk actions for the selected rows, such as ghost `Button`s. */
  actions?: () => unknown
}>()

const context = useListContext()
const count = computed(() => context?.selectedCount.value ?? 0)
// On a phone the header's select-all stands in for the button, to leave room for
// the actions. Not when `total` counts rows the header can't reach.
const headerCoversAll = computed(
  () =>
    !!context?.hasHeader.value &&
    context.selectAllCount.value >= (props.total ?? 0),
)
const anchor = useTemplateRef<HTMLElement>('anchor')

function clear() {
  context?.clearSelection()
}

// Escape clears the selection while focus is on the page or in this list.
// Focus in a menu or dialog means Escape belongs to that layer.
useEventListener(
  () => (count.value ? document : null),
  'keydown',
  (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || event.defaultPrevented) return
    const focused = document.activeElement
    const list = anchor.value?.closest('[data-slot="list"]')
    if (focused === document.body || (focused && list?.contains(focused))) {
      clear()
    }
  },
)
</script>
