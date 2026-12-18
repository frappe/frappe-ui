<script setup>
import { computed, inject } from 'vue'
import { Tooltip, sidebarCollapsedKey, sidebarToggleKey } from 'frappe-ui'

// The sidebar's right edge is its collapse control: a thin hit area along the
// line, no icon. The line darkens on hover and on keyboard focus. It sits inside
// the Sidebar, so it reads the same collapsed state and toggle the old item used.
const collapsed = inject(
  sidebarCollapsedKey,
  computed(() => false),
)
const toggle = inject(sidebarToggleKey, () => {})
</script>

<template>
  <Tooltip :text="collapsed ? 'Expand' : 'Collapse'" side="right">
    <button
      type="button"
      class="group/edge absolute inset-y-0 right-0 z-10 w-2 cursor-pointer focus-visible:outline-none focus-visible:ring-0"
      :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
      :aria-expanded="!collapsed"
      @click="toggle"
    >
      <span
        class="absolute inset-y-0 right-0 border-r-2 border-transparent transition-colors duration-150 group-hover/edge:border-outline-gray-4 group-focus-visible/edge:border-outline-gray-4"
        aria-hidden="true"
      />
    </button>
  </Tooltip>
</template>
