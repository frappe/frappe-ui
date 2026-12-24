<script setup lang="ts">
import { computed, ref } from 'vue'
import { Avatar, Button } from 'frappe-ui'
import { List, ListRow, ListCell } from 'frappe-ui/list'

const threads = [
  {
    name: '1',
    from: 'Rosa Diaz',
    subject: 'Renewal quote for next year',
    preview: 'Can you send the updated quote by Friday?',
    time: '10:42',
  },
  {
    name: '2',
    from: 'Jake Peralta',
    subject: 'Demo follow-up',
    preview: 'Thanks for the demo, the team liked the reports.',
    time: '09:15',
  },
  {
    name: '3',
    from: 'Amy Santiago',
    subject: 'Invoice INV-2041',
    preview: 'The invoice shows the old billing address.',
    time: 'Yesterday',
  },
  {
    name: '4',
    from: 'Terry Jeffords',
    subject: 'Onboarding call',
    preview: 'Tuesday at 3 works for us.',
    time: 'Mon',
  },
]

const openThread = ref<string | undefined>('2')
const selectable = ref(false)
const selection = ref<string[]>([])

function toggleSelectMode() {
  selectable.value = !selectable.value
  selection.value = []
}
const thread = computed(() => threads.find((t) => t.name === openThread.value))
</script>

<template>
  <div class="w-full">
    <div class="mb-2 flex h-7 items-center justify-end gap-3">
      <span v-if="selection.length" class="text-sm text-ink-gray-5">
        {{ selection.length }} selected
      </span>
      <Button @click="toggleSelectMode">
        {{ selectable ? 'Done' : 'Select' }}
      </Button>
    </div>
    <div class="flex h-80 w-full overflow-hidden rounded-5 border">
      <div class="w-72 shrink-0 overflow-y-auto border-r p-2">
        <List
          v-model:active="openThread"
          :selectable="selectable"
          v-model:selection="selection"
          :row-height="56"
        >
          <ListRow v-for="t in threads" :key="t.name" :value="t.name">
            <ListCell>
              <Avatar :label="t.from" size="lg" />
            </ListCell>
            <ListCell>
              <div class="w-full min-w-0">
                <div class="flex items-center gap-2">
                  <span class="truncate text-base-medium text-ink-gray-8">
                    {{ t.from }}
                  </span>
                  <span class="ml-auto shrink-0 text-sm text-ink-gray-5">
                    {{ t.time }}
                  </span>
                </div>
                <div class="mt-1 truncate text-sm text-ink-gray-5">
                  {{ t.subject }}
                </div>
              </div>
            </ListCell>
          </ListRow>
        </List>
      </div>
      <div v-if="thread" class="min-w-0 flex-1 space-y-2 p-5">
        <h3 class="text-xl-semibold text-ink-gray-8">{{ thread.subject }}</h3>
        <p class="text-base text-ink-gray-7">{{ thread.preview }}</p>
      </div>
    </div>
  </div>
</template>
