<script setup>
import { Avatar, Tooltip } from 'frappe-ui'
import { imageOf } from '../lib/deals'

// The assignee's face; the tip names them. `relative` lifts it above a row's
// stretched button so the tip shows.
defineProps({ task: { type: Object, required: true } })
</script>

<template>
  <span class="relative flex">
    <Tooltip :text="task.assignee">
      <Avatar
        :image="imageOf(task.assignee)"
        :label="task.assignee"
        size="sm"
      />
    </Tooltip>
  </span>
</template>
