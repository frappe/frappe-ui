<script setup>
import { computed, ref } from 'vue'
import { TabButtons } from 'frappe-ui'
import TaskActivitySpine from './TaskActivitySpine.vue'

// The activity of a task: the heading, the All / Comments / History filter and
// the history itself as a ruled timeline.
const props = defineProps({
  task: { type: Object, required: true },
})

const filter = ref('all')
const filters = [
  { label: 'All', value: 'all' },
  { label: 'Comments', value: 'comments' },
  { label: 'History', value: 'history' },
]

const entries = computed(() =>
  props.task.activity.filter((e) => {
    if (filter.value === 'comments') return e.type === 'comment'
    if (filter.value === 'history') return e.type !== 'comment'
    return true
  }),
)
// Folding a filtered History list would hide all of it.
const fold = computed(() => filter.value === 'all')
</script>

<template>
  <section>
    <div class="mb-4 flex items-center justify-between gap-3">
      <h2 class="text-lg-semibold text-ink-gray-8">Activity</h2>
      <TabButtons v-model="filter" :options="filters" size="sm" />
    </div>

    <p
      v-if="!entries.length && filter !== 'all'"
      class="mb-4 text-p-sm text-ink-gray-5"
    >
      {{ filter === 'comments' ? 'No comments yet.' : 'No history yet.' }}
    </p>

    <TaskActivitySpine :task="task" :entries="entries" :fold="fold" />
  </section>
</template>
