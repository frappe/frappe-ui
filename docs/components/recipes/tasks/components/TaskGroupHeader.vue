<script setup>
import { Button } from 'frappe-ui'
import { isOpen, toggleGroup, turn } from '../lib/tasks'

// A group's header, always visible: a chevron that turns, the group's icon, its
// name and how many tasks it holds. The whole header is one Button, so it works
// from the keyboard and on touch.
//
// It sits in the list's group header, which is padded to the row content. The
// button reaches back over the row padding (-ml-11 = the 32px checkbox column
// + 12px, -mr-3) and fills the height above the line, so its hover is a task
// row's hover. Its chevron lands on the row checkboxes' column and its icon on
// the status icons' column (ml-4 = the 16px chevron plus 16px). The
// `[button&]:` selectors out-rank Button's own height, radius and hover classes.
defineProps({ group: { type: Object, required: true } })
</script>

<template>
  <div class="relative flex min-w-0 flex-1 items-center self-stretch pb-px">
    <!-- The line under the header, drawn the way a row's divider is: a
         `list-divider` slot over the content columns, in the same token. It
         stays when the group is collapsed, so the header still reads as a
         closed section. -->
    <span
      data-slot="list-divider"
      aria-hidden="true"
      class="top-auto bottom-0 border-t border-outline-gray-1"
    />
    <Button
      variant="ghost"
      class="-ml-11 -mr-3 flex-1 [button&]:h-full [button&]:justify-start [button&]:rounded-5 [button&]:pl-3 [button&]:hover:bg-surface-gray-1 [button&]:active:bg-surface-gray-2"
      :aria-expanded="isOpen(group)"
      :aria-label="`${group.label}, ${group.tasks.length}`"
      @click="toggleGroup(group)"
    >
      <span class="flex w-full items-center">
        <span
          class="lucide-chevron-down size-4 shrink-0 text-ink-gray-5"
          :class="[turn, !isOpen(group) && '-rotate-90']"
          aria-hidden="true"
        />
        <span
          class="ml-4 size-4 shrink-0"
          :class="[
            group.icon,
            group.tone === 'danger' ? 'text-ink-red-5' : 'text-ink-gray-6',
          ]"
          aria-hidden="true"
        />
        <span class="ml-3 text-base-medium text-ink-gray-8">
          {{ group.label }}
        </span>
        <span class="ml-2 text-base tabular-nums text-ink-gray-5">
          {{ group.tasks.length }}
        </span>
      </span>
    </Button>
  </div>
</template>
