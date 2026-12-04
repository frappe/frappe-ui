<script setup>
import { ref } from 'vue'
import { Button, ButtonGroup } from 'frappe-ui'

const page = ref(1)
const pages = 12
</script>

<template>
  <div class="flex items-center gap-3">
    <span class="text-base text-ink-gray-6"
      >Page {{ page }} of {{ pages }}</span
    >
    <ButtonGroup>
      <Button
        variant="outline"
        icon="lucide-chevron-left"
        aria-label="Previous page"
        :disabled="page === 1"
        @click="page--"
      />
      <Button
        variant="outline"
        icon="lucide-chevron-right"
        aria-label="Next page"
        :disabled="page === pages"
        @click="page++"
      />
    </ButtonGroup>
  </div>
</template>
