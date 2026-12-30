<script setup lang="ts">
import { computed, ref } from 'vue'
import { Button, Dropdown } from 'frappe-ui'
import PhoneOptionSheet from '../../shell/PhoneOptionSheet.vue'
import { can, type Handlers } from '../lib/menu'
import type { DriveNode } from '../lib/files'

const props = defineProps<{
  items: DriveNode[]
  loaded: number
  more: boolean
  destination: string
  menu: any[] | null
  isDesktop: boolean
}>()
const emit = defineEmits<{
  done: []
  move: []
  download: []
  star: []
  trash: []
  removeRecent: []
  restore: []
  purge: []
}>()

const allCan = (key: 'move' | 'trash' | 'download' | 'restore' | 'purge') =>
  props.items.every((n) => (can(n) as any)[key])
const inTrash = computed(() => props.destination === 'trash')
const starLabel = computed(() =>
  props.items.every((n) => n.favourite) ? 'Unstar' : 'Star',
)
const label = computed(() =>
  props.more && props.items.length === props.loaded
    ? `${props.items.length} loaded items selected`
    : `${props.items.length} selected`,
)
const icons = computed(() => !props.isDesktop)
// On a phone the menu is a sheet.
const menuOpen = ref(false)
</script>

<template>
  <div
    class="flex h-7 items-center gap-2"
    role="toolbar"
    aria-label="Selected items"
  >
    <span
      class="me-2 whitespace-nowrap text-base tabular-nums text-ink-gray-7"
      aria-live="polite"
      >{{ label }}</span
    >
    <template v-if="inTrash">
      <Button
        :label="icons ? undefined : 'Restore'"
        :icon="icons ? 'lucide-undo-2' : undefined"
        :icon-left="icons ? undefined : 'lucide-undo-2'"
        :tooltip="icons ? 'Restore' : undefined"
        aria-label="Restore"
        :disabled="!allCan('restore')"
        @click="emit('restore')"
      />
      <Button
        :label="icons ? undefined : 'Delete forever'"
        :icon="icons ? 'lucide-trash-2' : undefined"
        :icon-left="icons ? undefined : 'lucide-trash-2'"
        :tooltip="icons ? 'Delete forever' : undefined"
        aria-label="Delete forever"
        :disabled="!allCan('purge')"
        @click="emit('purge')"
      />
    </template>
    <template v-else>
      <Button
        :label="icons ? undefined : 'Move'"
        :icon="icons ? 'lucide-folder-input' : undefined"
        :icon-left="icons ? undefined : 'lucide-folder-input'"
        :tooltip="icons ? 'Move' : undefined"
        aria-label="Move"
        :disabled="!allCan('move')"
        @click="emit('move')"
      />
      <Button
        :label="icons ? undefined : 'Download'"
        :icon="icons ? 'lucide-download' : undefined"
        :icon-left="icons ? undefined : 'lucide-download'"
        :tooltip="icons ? 'Download' : undefined"
        aria-label="Download"
        :disabled="!allCan('download')"
        @click="emit('download')"
      />
      <Button
        :label="icons ? undefined : starLabel"
        :icon="icons ? 'lucide-star' : undefined"
        :icon-left="icons ? undefined : 'lucide-star'"
        :tooltip="icons ? starLabel : undefined"
        :aria-label="starLabel"
        @click="emit('star')"
      />
      <Button
        :label="icons ? undefined : 'Move to trash'"
        :icon="icons ? 'lucide-trash-2' : undefined"
        :icon-left="icons ? undefined : 'lucide-trash-2'"
        :tooltip="icons ? 'Move to trash' : undefined"
        aria-label="Move to trash"
        :disabled="!allCan('trash')"
        @click="emit('trash')"
      />
      <Button
        v-if="destination === 'recent'"
        :label="icons ? undefined : 'Remove from Recent'"
        :icon="icons ? 'lucide-list-x' : undefined"
        :icon-left="icons ? undefined : 'lucide-list-x'"
        :tooltip="icons ? 'Remove from Recent' : undefined"
        aria-label="Remove from Recent"
        @click="emit('removeRecent')"
      />
    </template>
    <template v-if="menu && !isDesktop">
      <Button
        icon="lucide-ellipsis"
        aria-label="More actions"
        @click="menuOpen = true"
      />
      <PhoneOptionSheet
        v-model:open="menuOpen"
        :title="items[0]?.title"
        :options="menu"
      />
    </template>
    <Dropdown
      v-else-if="menu"
      :options="menu"
      align="start"
      :button="{
        icon: 'lucide-ellipsis',
        tooltip: 'More actions',
        'aria-label': 'More actions',
      }"
    />
    <span class="flex-1" />
    <Button variant="ghost" label="Done" @click="emit('done')" />
  </div>
</template>
