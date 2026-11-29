<template>
  <EditorPopover
    dialog-label="Embed link"
    content-class="flex items-center rounded-5 p-1"
    :autofocus="false"
    :trapped="false"
  >
    <Button
      size="xs"
      variant="ghost"
      :icon-left="'lucide-square-play'"
      @click="$emit('embed')"
    >
      Embed
    </Button>
  </EditorPopover>
</template>

<script setup lang="ts">
import Button from '#components/Button/Button.vue'
import EditorPopover from '#molecules/editor/components/EditorPopover.vue'

defineEmits<{ (e: 'embed'): void }>()
</script>
