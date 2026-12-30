<script setup>
import { computed } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { TabButtons } from 'frappe-ui'
import { list, scopeCounts } from '../lib/tasks'

// Which tasks: assigned to me, created by me, or all, each with its count.
// Three tabs with counts need more than a phone's width, so the words shorten.
const narrow = useMediaQuery('(max-width: 639px)')
const scopes = computed(() => [
  { label: narrow.value ? 'Assigned' : 'Assigned to me', value: 'assigned' },
  { label: narrow.value ? 'Created' : 'Created by me', value: 'created' },
  { label: 'All', value: 'all' },
])
</script>

<template>
  <TabButtons v-model="list.scope" :options="scopes">
    <template #suffix="{ button }">
      <span class="ml-1.5 tabular-nums text-ink-gray-5">
        {{ scopeCounts[button.value] }}
      </span>
    </template>
  </TabButtons>
</template>
