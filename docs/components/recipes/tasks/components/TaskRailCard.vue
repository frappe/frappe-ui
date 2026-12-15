<script setup>
import { ref } from 'vue'
import { Button } from 'frappe-ui'
import { fold, turn } from '../lib/tasks'

// One card of the workbench rail: a title and a chevron where folding the card
// helps.
//
// The inset you see is the same on all four sides. The card pads 1rem, but a
// 1.75rem row holding 14px text (an 18.9px line) leaves (28 - 18.9) / 2 = 4.5px
// above and below the line, and the line itself leaves another 4.4px above the
// capitals, so text would sit ~9px further in at the top and bottom than at
// the left. The first row therefore hangs 0.5rem into the padding (`-mt-2`)
// and the last one does too (`-mb-2`, or `bottom-hang` for content whose row
// is shorter, such as a 1.5rem tag in a 1.75rem row: 2px, `-mb-0.5`, and none
// for a progress bar, which is its own visible edge).
defineProps({
  title: { type: String, required: true },
  collapsible: Boolean,
  bottomHang: { type: String, default: '-mb-2' },
})

const open = ref(true)
</script>

<template>
  <section class="rounded-5 bg-surface-elevation-1 p-4 shadow-sm">
    <header class="-mt-2 flex h-7 items-center">
      <Button
        v-if="collapsible"
        variant="ghost"
        size="sm"
        :label="title"
        :aria-expanded="open"
        class="-ml-2 text-ink-gray-8"
        @click="open = !open"
      >
        <template #suffix>
          <span
            class="lucide-chevron-down size-4"
            :class="[turn, !open && '-rotate-90']"
            aria-hidden="true"
          />
        </template>
      </Button>
      <h3 v-else class="text-base-medium text-ink-gray-8">{{ title }}</h3>
    </header>
    <!-- The body stays mounted and folds by animating its grid row. The gap
         above it sits inside the clipped box so it folds too; the bottom hang
         stays outside, where it can't clip the content. The clip box reaches
         out over the card's padding (-mx-4, padded back with px-4; -mb-1 with
         pb-1 below) so what hangs into the padding, hover fills and focus
         rings included, isn't cut, and the layout doesn't move. -->
    <div
      class="grid"
      :class="[bottomHang, open ? fold.open : fold.closed]"
      :inert="!open"
    >
      <div class="-mx-4 -mb-1 min-h-0 overflow-hidden px-4 pb-1">
        <div class="pt-3">
          <slot />
        </div>
      </div>
    </div>
  </section>
</template>
