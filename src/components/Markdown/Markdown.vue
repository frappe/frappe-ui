<template>
  <div class="prose prose-v3 prose-p-spacing max-w-none" v-html="html"></div>
</template>

<script setup lang="ts">
import DOMPurify from 'dompurify'
import { ref, watch } from 'vue'
import type { MarkdownProps } from './types'

const props = withDefaults(defineProps<MarkdownProps>(), { text: '' })

const escapeMap: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

function escapeHTML(text: string) {
  return text.replace(/[&<>"']/g, (char) => escapeMap[char])
}

// DOMPurify needs a real DOM, so `sanitize` doesn't exist during SSR
// (`isSupported` is false). Print the source escaped instead; the client
// renders and sanitizes it on hydration.
const html = ref(DOMPurify.isSupported ? '' : escapeHTML(props.text))

// `marked` loads on first render, so root does not carry it for apps that
// never show Markdown (ADR-0010, limb a).
watch(
  () => props.text,
  async (text) => {
    if (!DOMPurify.isSupported) return
    const { markdownToHTML } = await import('../../utils/markdown')
    if (text !== props.text) return // a newer text is rendering
    html.value = DOMPurify.sanitize(markdownToHTML(text))
  },
  { immediate: true },
)
</script>
