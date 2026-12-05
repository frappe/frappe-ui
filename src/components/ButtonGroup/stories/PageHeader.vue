<script setup>
import { ref } from 'vue'
import { Button, ButtonGroup, Dropdown } from 'frappe-ui'

const publishing = ref(false)
function publish() {
  publishing.value = true
  setTimeout(() => (publishing.value = false), 1500)
}
const options = [
  { label: 'Schedule for later', icon: 'lucide-calendar-clock' },
  { label: 'Publish to members only', icon: 'lucide-lock' },
  { label: 'Save as draft', icon: 'lucide-file-pen' },
]
</script>

<template>
  <div
    class="flex w-full max-w-[640px] items-center gap-3 rounded-6 border border-outline-gray-1 bg-surface-base px-4 py-3"
  >
    <div class="min-w-0">
      <div class="text-sm text-ink-gray-5">Blog / Posts</div>
      <div class="truncate text-lg font-semibold text-ink-gray-9">
        What is new in the December release
      </div>
    </div>
    <div class="ms-auto flex shrink-0 items-center gap-2">
      <Button variant="ghost" icon-left="lucide-eye" label="Preview" />
      <ButtonGroup>
        <Button
          variant="solid"
          label="Publish"
          :loading="publishing"
          @click="publish"
        />
        <Dropdown :options="options" align="end" :disabled="publishing">
          <Button
            variant="solid"
            icon="lucide-chevron-down"
            aria-label="More publish options"
            :disabled="publishing"
          />
        </Dropdown>
      </ButtonGroup>
    </div>
  </div>
</template>
