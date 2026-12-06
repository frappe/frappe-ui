<script setup lang="ts">
import { ref } from 'vue'
import DateCalendar from '../DateCalendar.vue'
import { dayjs } from '../../../utils/dayjs'

const startDate = ref(dayjs().format('YYYY-MM-DD'))
</script>

<template>
  <div class="flex w-full flex-col items-center gap-3 py-10">
    <div class="w-full max-w-sm rounded-5 border px-2 py-3">
      <DateCalendar v-model="startDate" fluid />
    </div>
    <span class="text-p-sm text-ink-gray-6">
      {{ startDate || 'No date selected' }}
    </span>
  </div>
</template>
