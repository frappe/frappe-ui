<script setup>
import { reactive } from 'vue'
import { Button, ButtonGroup } from 'frappe-ui'

const marks = reactive({ bold: true, italic: false, underline: false })
const buttons = [
  { mark: 'bold', icon: 'lucide-bold', tooltip: 'Bold' },
  { mark: 'italic', icon: 'lucide-italic', tooltip: 'Italic' },
  { mark: 'underline', icon: 'lucide-underline', tooltip: 'Underline' },
]
</script>

<template>
  <div
    class="w-full max-w-[640px] overflow-hidden rounded-6 border border-outline-gray-1 bg-surface-base"
  >
    <div
      class="flex items-center gap-2 border-b border-outline-gray-1 px-2 py-1.5"
    >
      <ButtonGroup aria-label="Text style">
        <Button
          v-for="b in buttons"
          :key="b.mark"
          variant="ghost"
          :icon="b.icon"
          :tooltip="b.tooltip"
          :aria-pressed="marks[b.mark]"
          :data-state="marks[b.mark] ? 'active' : undefined"
          @click="marks[b.mark] = !marks[b.mark]"
        />
      </ButtonGroup>
      <ButtonGroup aria-label="Lists">
        <Button variant="ghost" icon="lucide-list" tooltip="Bulleted list" />
        <Button
          variant="ghost"
          icon="lucide-list-ordered"
          tooltip="Numbered list"
        />
      </ButtonGroup>
    </div>
    <p
      class="px-4 py-3 text-p-base text-ink-gray-8"
      :class="{
        'font-semibold': marks.bold,
        italic: marks.italic,
        underline: marks.underline,
      }"
    >
      Thanks for the quick reply. The new invoice is attached.
    </p>
  </div>
</template>
