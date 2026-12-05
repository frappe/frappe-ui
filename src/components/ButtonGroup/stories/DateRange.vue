<script setup>
import { computed, ref } from 'vue'
import { Button, ButtonGroup, DatePicker, dayjs } from 'frappe-ui'

const day = ref(dayjs().format('YYYY-MM-DD'))
const start = computed(() => dayjs(day.value).startOf('week'))
const label = computed(() => {
  const end = start.value.add(6, 'day')
  return `${start.value.format('MMM D')} – ${end.format(
    end.month() === start.value.month() ? 'D, YYYY' : 'MMM D, YYYY',
  )}`
})
const move = (weeks) =>
  (day.value = dayjs(day.value).add(weeks, 'week').format('YYYY-MM-DD'))
</script>

<template>
  <div class="flex items-center gap-3">
    <span class="text-base text-ink-gray-8">Timesheet</span>
    <ButtonGroup aria-label="Week">
      <Button
        variant="outline"
        icon="lucide-chevron-left"
        aria-label="Previous week"
        @click="move(-1)"
      />
      <DatePicker v-model="day">
        <template #trigger>
          <Button
            variant="outline"
            icon-left="lucide-calendar"
            :label="label"
            class="tabular-nums"
          />
        </template>
      </DatePicker>
      <Button
        variant="outline"
        icon="lucide-chevron-right"
        aria-label="Next week"
        @click="move(1)"
      />
    </ButtonGroup>
  </div>
</template>
