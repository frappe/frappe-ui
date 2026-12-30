<script setup>
// First use of a tab: one line of copy. The add action is the button in the
// deal page's tab bar.
defineProps({
  copy: { type: String, required: true },
})
</script>

<template>
  <div class="flex flex-col items-center gap-3 py-12 text-center">
    <p class="text-p-base text-ink-gray-5">{{ copy }}</p>
  </div>
</template>
