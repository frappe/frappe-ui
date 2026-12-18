<script setup>
import { computed, reactive } from 'vue'
import { Avatar, Button } from 'frappe-ui'
import { imageOf, me, segmentActivity } from '../lib/tasks'
import TaskActivityItem from './TaskActivityItem.vue'
import TaskComposer from './TaskComposer.vue'

// A ruled timeline: one rule through a shared gutter of avatars and event
// icons. Comments sit in outlined boxes, events are one muted line each, and a
// run of 3 or more events folds into one "Show N changes" row. The composer is
// the last row, on the rule like the others.
const props = defineProps({
  task: { type: Object, required: true },
  entries: { type: Array, required: true },
  fold: { type: Boolean, default: true },
})

const expanded = reactive({})

const rows = computed(() => {
  const out = []
  const segments = props.fold
    ? segmentActivity(props.entries)
    : props.entries.map((item) => ({ kind: 'item', key: item.id, item }))
  for (const segment of segments) {
    if (segment.kind === 'item') {
      out.push({ key: segment.key, item: segment.item })
      continue
    }
    out.push({ key: segment.key, fold: segment })
    if (expanded[segment.key]) {
      segment.items.forEach((item) => out.push({ key: item.id, item }))
    }
  }
  return out
})

const total = computed(() => rows.value.length + 1)
function position(i) {
  if (total.value === 1) return 'only'
  if (i === 0) return 'first'
  return i === total.value - 1 ? 'last' : 'middle'
}
// The composer's box has a 1px border and 0.5rem of padding, then a line of
// about 19.5px, so its first line is centred ~1 + 8 + 9.75 = 19px below its
// top (it sits at 20 with the border). The 1.5rem avatar sits 0.5rem down
// (centre 8 + 12 = 20px). The row has 0.5rem of padding, so the rule ends at
// 8 + 20 = 28px: h-7.
const composerRule = computed(
  () =>
    ({ only: '', last: 'top-0 h-7' })[position(rows.value.length)] ??
    'top-0 h-7',
)
</script>

<template>
  <ul>
    <template v-for="(row, i) in rows" :key="row.key">
      <TaskActivityItem
        v-if="row.item"
        :item="row.item"
        :position="position(i)"
      />
      <li
        v-else
        class="relative grid grid-cols-[2rem_minmax(0,1fr)] items-center gap-x-3 py-1.5"
      >
        <span
          class="absolute left-4 top-0 bottom-0 w-0.5 -translate-x-1/2 bg-surface-gray-3"
          aria-hidden="true"
        />
        <div class="relative flex justify-center">
          <span class="grid size-6 place-items-center bg-surface-base">
            <span
              class="lucide-ellipsis size-3.5 text-ink-gray-5"
              aria-hidden="true"
            />
          </span>
        </div>
        <div>
          <Button
            variant="ghost"
            size="sm"
            class="-ml-2 text-ink-gray-6"
            :aria-expanded="Boolean(expanded[row.fold.key])"
            :label="`${expanded[row.fold.key] ? 'Hide' : 'Show'} ${row.fold.items.length} changes`"
            @click="expanded[row.fold.key] = !expanded[row.fold.key]"
          />
        </div>
      </li>
    </template>

    <li
      class="relative grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-x-3 pt-2"
    >
      <span
        v-if="composerRule"
        class="absolute left-4 w-0.5 -translate-x-1/2 bg-surface-gray-3"
        :class="composerRule"
        aria-hidden="true"
      />
      <div class="relative flex justify-center pt-2">
        <Avatar :image="imageOf(me)" :label="me" size="md" />
      </div>
      <TaskComposer :task="task" />
    </li>
  </ul>
</template>
