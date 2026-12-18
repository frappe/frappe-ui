<script setup lang="ts">
import { ref } from 'vue'
import { BottomSheet, Button, Popover } from 'frappe-ui'
import { usePhone } from '../../shell/phone'
import ViewSettingsBody from './ViewSettingsBody.vue'
import type { ColumnKey, ViewMode } from '../lib/view'

// Suite's view settings: one settings button. Its content opens in a popover, and in a sheet
// on a phone.
defineProps<{
  view: ViewMode
  arrangeable: boolean
  inOwnSpace: boolean
  offered: Record<ColumnKey, boolean>
  dateColumn: 'modified' | 'opened'
}>()
const emit = defineEmits<{ 'update:view': [view: ViewMode] }>()

const phone = usePhone()
const open = ref(false)
</script>

<template>
  <template v-if="phone">
    <Button
      icon="lucide-settings-2"
      aria-label="View settings"
      @click="open = true"
    />
    <BottomSheet v-model:open="open" title="View settings">
      <ViewSettingsBody
        class="pb-6"
        v-bind="$props"
        @update:view="emit('update:view', $event)"
      />
    </BottomSheet>
  </template>
  <Popover v-else align="end">
    <template #trigger>
      <Button icon="lucide-settings-2" aria-label="View settings" />
    </template>
    <ViewSettingsBody
      class="w-80 max-w-[calc(100vw-20px)]"
      v-bind="$props"
      @update:view="emit('update:view', $event)"
    />
  </Popover>
</template>
