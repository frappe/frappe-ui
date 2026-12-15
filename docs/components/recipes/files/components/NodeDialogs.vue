<script setup lang="ts">
import { ref } from 'vue'
import RenameDialog from './RenameDialog.vue'
import NodeInfoDialog from './NodeInfoDialog.vue'
import ShareDialog from './ShareDialog.vue'
import FolderPicker from './FolderPicker.vue'
import { copy, move, parentIsActive, restore } from '../state'
import type { DriveNode } from '../lib/files'

const emit = defineEmits<{ changed: [] }>()

const renameOpen = ref(false)
const renameTarget = ref<DriveNode | null>(null)
const infoOpen = ref(false)
const infoId = ref<string | null>(null)
const shareOpen = ref(false)
const shareTarget = ref<DriveNode | null>(null)
const pickerOpen = ref(false)
const pickerMode = ref<'move' | 'copy' | 'restore'>('move')
const pickerItems = ref<DriveNode[]>([])

function picker(mode: 'move' | 'copy' | 'restore', n: DriveNode) {
  pickerMode.value = mode
  pickerItems.value = [n]
  pickerOpen.value = true
}
function choose(dest: string, title: string) {
  const [n] = pickerItems.value
  pickerOpen.value = false
  if (pickerMode.value === 'move') move([n], dest, title)
  else if (pickerMode.value === 'copy') copy([n], dest, title)
  else restore([n], dest)
  emit('changed')
}

defineExpose({
  rename(n: DriveNode) {
    renameTarget.value = n
    renameOpen.value = true
  },
  details(n: DriveNode) {
    infoId.value = n.id
    infoOpen.value = true
  },
  share(n: DriveNode) {
    shareTarget.value = n
    shareOpen.value = true
  },
  move: (n: DriveNode) => picker('move', n),
  copy: (n: DriveNode) => picker('copy', n),
  restore(n: DriveNode) {
    if (parentIsActive(n)) {
      restore([n])
      emit('changed')
    } else picker('restore', n)
  },
})
</script>

<template>
  <RenameDialog v-model:open="renameOpen" :node="renameTarget" />
  <NodeInfoDialog v-model:open="infoOpen" :node="infoId" />
  <ShareDialog v-model:open="shareOpen" :node="shareTarget" />
  <FolderPicker
    v-model:open="pickerOpen"
    :mode="pickerMode"
    :items="pickerItems"
    @choose="choose"
  />
</template>
