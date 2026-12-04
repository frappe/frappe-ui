<script setup>
import { ref } from 'vue'
import { Button, ButtonGroup, Dropdown } from 'frappe-ui'

const publishing = ref(false)
function publish() {
  publishing.value = true
  setTimeout(() => (publishing.value = false), 1500)
}
const options = [
  {
    label: 'Publish to staging',
    icon: 'lucide-flask-conical',
    onClick: publish,
  },
  { label: 'Schedule…', icon: 'lucide-calendar-clock' },
]
</script>

<template>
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
</template>
