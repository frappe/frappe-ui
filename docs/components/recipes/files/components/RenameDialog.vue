<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { Button, Dialog, FormControl } from 'frappe-ui'
import { rename } from '../state'
import { selectStem, type DriveNode } from '../lib/files'

const props = defineProps<{ node: DriveNode | null }>()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ renamed: [node: DriveNode] }>()
const title = ref('')

watch(
  [open, () => props.node],
  async ([isOpen, node]) => {
    if (!isOpen || !node) return
    title.value = node.title
    await nextTick()
    requestAnimationFrame(() => {
      const input =
        document.querySelector<HTMLInputElement>('#rename-node input')
      if (!input) return
      input.focus()
      if (node.kind === 'file') selectStem(input)
      else input.select()
    })
  },
  { immediate: true },
)

function submit() {
  if (!props.node || !title.value.trim()) return
  rename(props.node, title.value)
  emit('renamed', props.node)
  open.value = false
}
</script>

<template>
  <Dialog v-model:open="open" title="Rename" size="md">
    <form id="rename-node" @submit.prevent="submit">
      <FormControl v-model="title" label="Name" required />
    </form>
    <template #actions>
      <div class="flex justify-end gap-2">
        <Button label="Cancel" @click="open = false" />
        <Button
          type="submit"
          form="rename-node"
          variant="solid"
          theme="gray"
          label="Rename"
        />
      </div>
    </template>
  </Dialog>
</template>
