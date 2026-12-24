<script setup lang="ts">
import { KeyboardShortcut, Tooltip } from 'frappe-ui'

// A tooltip for a control that has a keyboard shortcut: the name, then the keys.
defineProps<{ label: string; combo: string; alt?: string[] }>()
</script>

<template>
  <Tooltip>
    <template #content>
      <span class="flex items-center gap-1.5"
        >{{ label }} <KeyboardShortcut :combo="combo" :alt-combos="alt"
      /></span>
    </template>
    <slot />
  </Tooltip>
</template>
