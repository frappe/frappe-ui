<script setup>
import { computed } from 'vue'
import { Tag, Tooltip } from 'frappe-ui'
import { useOpenTask } from '../lib/openTask'
import { labelDotClass } from '../lib/tasks'

// A task's labels as quiet tags: no chip, just the colour dot and the word, to
// stay out of the way of the dates. Only `max` show; the rest collapse into a
// "+N" tag whose tip lists them, so nothing is ever clipped mid-word.
const props = defineProps({
  task: { type: Object, required: true },
  max: { type: Number, default: 2 },
})
const shown = computed(() => props.task.labels.slice(0, props.max))
const hidden = computed(() => props.task.labels.slice(props.max))
const open = useOpenTask()
</script>

<template>
  <span
    v-if="task.labels.length"
    class="flex min-w-0 shrink-0 items-center gap-1"
  >
    <Tag
      v-for="label in shown"
      :key="label"
      :label="label"
      size="sm"
      variant="ghost"
      theme="gray"
    >
      <template #prefix>
        <span
          class="size-1.5 rounded-full"
          :class="labelDotClass(label)"
          aria-hidden="true"
        />
      </template>
    </Tag>
    <span v-if="hidden.length" class="relative flex" @click.stop="open(task)">
      <Tooltip :text="hidden.join(', ')">
        <Tag :label="`+${hidden.length}`" size="sm" variant="ghost" />
      </Tooltip>
    </span>
  </span>
</template>
