<script setup>
import { computed } from 'vue'
import { Avatar, Tooltip } from 'frappe-ui'
import { useOpenTask } from '../lib/openTask'
import { imageOf } from '../lib/tasks'

// Up to three faces; the tip names everyone.
const props = defineProps({ task: { type: Object, required: true } })
const names = computed(() => props.task.assignees.join(', '))
const open = useOpenTask()
</script>

<template>
  <span
    v-if="task.assignees.length"
    class="relative flex"
    @click.stop="open(task)"
  >
    <Tooltip :text="names">
      <span class="flex -space-x-1">
        <Avatar
          v-for="name in task.assignees.slice(0, 3)"
          :key="name"
          :image="imageOf(name)"
          :label="name"
          size="sm"
        />
      </span>
    </Tooltip>
  </span>
</template>
