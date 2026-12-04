<script setup>
import { ref } from 'vue'
import { Button, ButtonGroup } from 'frappe-ui'

const active = ref(true)
</script>

<template>
  <ButtonGroup v-if="active">
    <Button icon-left="lucide-list-filter" label="Status: Open" />
    <Button
      icon="lucide-x"
      aria-label="Clear status filter"
      @click="active = false"
    />
  </ButtonGroup>
  <Button
    v-else
    icon-left="lucide-list-filter"
    label="Filter"
    @click="active = true"
  />
</template>
