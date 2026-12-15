<script setup>
import { Editor, EditorContent, RichTextKit } from 'frappe-ui/editor'

defineProps({ task: { type: Object, required: true } })
const extensions = [RichTextKit]
</script>

<template>
  <Editor
    :key="task.id"
    v-model="task.description"
    :extensions="extensions"
    placeholder="Add a description"
  >
    <!-- The editor's prose is 15px / 1.7 by default, with every child size in
         em of that. The paragraph type on the same element wins over it and
         the lists and headings inside follow. -->
    <EditorContent class="min-h-12 text-p-base text-ink-gray-8" />
  </Editor>
</template>
