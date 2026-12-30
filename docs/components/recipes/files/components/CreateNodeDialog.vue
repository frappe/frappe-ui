<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Button, Dialog, FormControl } from 'frappe-ui'
import { createNode } from '../state'
import type { DriveNode } from '../lib/files'

const props = defineProps<{
  request: { parent: string; kind: 'folder' | 'link' } | null
}>()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ created: [node: DriveNode] }>()

const title = ref('')
const url = ref('')
const titleError = ref<string>()
const urlError = ref<string>()
const noun = computed(() => props.request?.kind ?? 'folder')

watch(
  () => [open.value, props.request] as const,
  ([isOpen]) => {
    if (!isOpen) return
    title.value = props.request?.kind === 'link' ? '' : `Untitled ${noun.value}`
    url.value = ''
    titleError.value = undefined
    urlError.value = undefined
  },
  { immediate: true },
)

function validUrl(value: string) {
  try {
    return ['http:', 'https:'].includes(new URL(value.trim()).protocol)
  } catch {
    return false
  }
}

function submit() {
  const request = props.request
  if (!request) return
  titleError.value = title.value.trim() ? undefined : 'Enter a name.'
  urlError.value =
    request.kind !== 'link' || validUrl(url.value)
      ? undefined
      : 'Enter a full URL, starting with https://.'
  if (titleError.value || urlError.value) return
  const created = createNode(
    request.parent,
    request.kind,
    title.value.trim(),
    request.kind === 'link' ? url.value.trim() : undefined,
  )
  open.value = false
  emit('created', created)
}
</script>

<template>
  <Dialog v-model:open="open" :title="`New ${noun}`" size="md">
    <form
      id="create-node"
      class="space-y-4"
      novalidate
      @submit.prevent="submit"
    >
      <FormControl
        v-model="title"
        label="Name"
        required
        autofocus
        :error="titleError"
        @update:model-value="titleError = undefined"
      />
      <FormControl
        v-if="request?.kind === 'link'"
        v-model="url"
        label="URL"
        type="url"
        placeholder="https://"
        required
        :error="urlError"
        @update:model-value="urlError = undefined"
      />
    </form>
    <template #actions>
      <div class="flex justify-end gap-2">
        <Button label="Cancel" @click="open = false" />
        <Button
          type="submit"
          form="create-node"
          variant="solid"
          theme="gray"
          label="Create"
        />
      </div>
    </template>
  </Dialog>
</template>
