<script setup lang="ts">
import { ref } from 'vue'
import { Button } from 'frappe-ui'
import { List, ListRow, ListCell } from 'frappe-ui/list'

type Rsvp = 'no' | 'maybe' | 'accept'

const events = ref([
  {
    id: '1',
    month: 'Mar',
    day: '30',
    time: '1:15 - 1:45 PM',
    title: 'Rebranding Strategies',
    rsvp: null as Rsvp | null,
  },
  {
    id: '2',
    month: 'Mar',
    day: '31',
    time: '2:30 - 3:00 PM',
    title: 'Rebranding Strategies',
    rsvp: null as Rsvp | null,
  },
  {
    id: '3',
    month: 'Apr',
    day: '03',
    time: '4:00 - 4:30 PM',
    title: 'Discussion on Product refresh',
    rsvp: null as Rsvp | null,
  },
  {
    id: '4',
    month: 'Apr',
    day: '04',
    time: '5:15 - 5:45 PM',
    title: 'Product Evolution Meeting',
    rsvp: null as Rsvp | null,
  },
  {
    id: '5',
    month: 'Apr',
    day: '07',
    time: '6:30 - 7:00 PM',
    title: 'Branding Transformation',
    rsvp: null as Rsvp | null,
  },
])

const answers: { value: Rsvp; label: string }[] = [
  { value: 'no', label: 'No' },
  { value: 'maybe', label: 'Maybe' },
  { value: 'accept', label: 'Accept' },
]

// Until someone answers, Accept carries the fill. After that the fill
// follows the answer.
function variantFor(rsvp: Rsvp | null, answer: Rsvp) {
  return (rsvp ?? 'accept') === answer ? 'subtle' : 'ghost'
}
</script>

<template>
  <!-- Rows hold their own buttons, so they stay static; `hoverable` gives
       them the hover fill. -->
  <List
    class="w-full max-w-md overflow-hidden rounded-6 border border-outline-gray-1 list-row-px-2.5"
    divider="full"
  >
    <ListRow v-for="event in events" :key="event.id" class="py-2.5" hoverable>
      <ListCell>
        <div
          class="flex size-11 flex-col items-center justify-center rounded-4 border border-outline-gray-2 bg-surface-base"
        >
          <span class="text-2xs-medium uppercase text-ink-red-5">{{
            event.month
          }}</span>
          <span class="text-lg-medium leading-tighter text-ink-gray-9">{{
            event.day
          }}</span>
        </div>
      </ListCell>
      <ListCell>
        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <p class="truncate text-base-medium text-ink-gray-5">
            {{ event.time }}
          </p>
          <p class="truncate text-p-base-medium text-ink-gray-8">
            {{ event.title }}
          </p>
        </div>
      </ListCell>
      <ListCell>
        <div
          class="flex gap-1"
          role="group"
          :aria-label="`RSVP to ${event.title}`"
        >
          <Button
            v-for="answer in answers"
            :key="answer.value"
            :variant="variantFor(event.rsvp, answer.value)"
            :aria-pressed="event.rsvp === answer.value"
            @click="
              event.rsvp = event.rsvp === answer.value ? null : answer.value
            "
          >
            {{ answer.label }}
          </Button>
        </div>
      </ListCell>
    </ListRow>
  </List>
</template>
