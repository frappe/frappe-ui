<script setup lang="ts">
// Shows a story at phone width inside a ComponentPreview. An iframe is the only
// way the story's own breakpoints see a phone-sized viewport, whatever the
// reader's window. The frame grows to the story's height (same origin, so the
// document is readable) and shrinks to the card on a real phone.
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { withBase } from 'vitepress'

const props = defineProps<{
  /** A slug from ./slugs.ts. */
  slug: string
  /** Accessible name for the frame. */
  title: string
}>()

const frame = useTemplateRef<HTMLIFrameElement>('frame')
const height = ref(480)
let observer: ResizeObserver | undefined
let frameRequest = 0
let attempts = 0

function fitToContent() {
  // The iframe's own ResizeObserver, so the observer lives in the realm of the
  // element it watches.
  const view = frame.value?.contentWindow as
    | (Window & typeof globalThis)
    | null
    | undefined
  if (!view || view.location.href === 'about:blank') return
  const root = view.document.querySelector<HTMLElement>('[data-story-demo]')
  // The demo page renders on the client, so its root can appear after load.
  if (!root) {
    // About five seconds of frames, then give up and keep the default height.
    if (attempts++ < 300) frameRequest = requestAnimationFrame(fitToContent)
    return
  }
  observer?.disconnect()
  observer = new view.ResizeObserver(() => {
    // The height is border-box, so add the frame's own border.
    const border = frame.value
      ? frame.value.offsetHeight - frame.value.clientHeight
      : 0
    height.value = Math.ceil(root.getBoundingClientRect().height) + border
  })
  observer.observe(root)
}

// The iframe can finish loading before this page hydrates, and then its load
// event has already gone.
onMounted(() => {
  if (frame.value?.contentDocument?.readyState === 'complete') fitToContent()
})
onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frameRequest)
})
</script>

<template>
  <iframe
    ref="frame"
    :src="withBase(`/demo/${props.slug}`)"
    :title="props.title"
    class="block w-full max-w-[375px] rounded-6 border border-outline-gray-1 bg-surface-base"
    :style="{ height: `${height}px` }"
    @load="fitToContent"
  />
</template>
