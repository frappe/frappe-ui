<script setup lang="ts">
import { ref } from 'vue'
import { BottomSheet, Button, Textarea, useDismissOnBack } from 'frappe-ui'

const isWriting = ref(false)
const isPickingTemplate = ref(false)
const reply = ref('')
const templates = [
  'Thanks, we are looking into it',
  'Can you share a screenshot?',
  'Fixed in the latest release',
  'Closing this ticket',
]

// The editor is neither a BottomSheet nor a Dialog, so it asks for Back itself.
useDismissOnBack(isWriting, () => (isWriting.value = false))

function insert(template: string) {
  reply.value = template
  isPickingTemplate.value = false
}
</script>

<template>
  <Button
    label="Reply to Jane"
    icon-left="lucide-reply"
    @click="isWriting = true"
  />

  <div
    v-if="isWriting"
    class="fixed inset-0 z-40 flex flex-col bg-surface-base"
    role="dialog"
    aria-label="Reply"
  >
    <div class="flex items-center gap-2 px-2 py-2">
      <Button
        variant="ghost"
        icon="lucide-x"
        aria-label="Close"
        @click="isWriting = false"
      />
      <span class="flex-1 text-lg-semibold text-ink-gray-9">Reply</span>
      <Button
        label="Template"
        icon-left="lucide-file-text"
        @click="isPickingTemplate = true"
      />
    </div>
    <div class="flex-1 p-4">
      <Textarea
        v-model="reply"
        :rows="8"
        aria-label="Message"
        placeholder="Write a reply"
      />
    </div>
  </div>

  <BottomSheet v-model:open="isPickingTemplate" title="Insert template">
    <div class="flex flex-col p-2 pb-8">
      <button
        v-for="template in templates"
        :key="template"
        type="button"
        class="rounded-4 px-3 py-2.5 text-start text-p-base text-ink-gray-8 hover:bg-surface-gray-2"
        @click="insert(template)"
      >
        {{ template }}
      </button>
    </div>
  </BottomSheet>
</template>
