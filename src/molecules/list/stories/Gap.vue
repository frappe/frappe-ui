<script setup lang="ts">
import { ref } from 'vue'
import { Avatar, Button } from 'frappe-ui'
import { List, ListRow, ListCell, ListRows } from 'frappe-ui/list'

const threads = [
  {
    name: '1',
    from: 'Rosa Diaz',
    subject: 'Weekly sync notes',
    time: '9:24 AM',
  },
  {
    name: '2',
    from: 'Jake Peralta',
    subject: 'New onboarding mockups',
    time: '8:02 AM',
  },
  {
    name: '3',
    from: 'Amy Santiago',
    subject: 'Q3 hiring plan',
    time: 'Yesterday',
  },
  {
    name: '4',
    from: 'Terry Jeffords',
    subject: 'Search incident review',
    time: 'Mon',
  },
  {
    name: '5',
    from: 'Raymond Holt',
    subject: 'Docs sprint retrospective',
    time: 'Sun',
  },
]

const openId = ref<string | undefined>('2')
const selectable = ref(false)
const selection = ref<string[]>(['3', '4'])
</script>

<template>
  <div class="w-full">
    <div class="mb-2 flex justify-end">
      <Button @click="selectable = !selectable">
        {{ selectable ? 'Done' : 'Select' }}
      </Button>
    </div>
    <!-- 4px between rows: the open row and, on a phone, selected rows keep
         their own rounded fill. -->
    <List
      v-model:active="openId"
      v-model:selection="selection"
      :selectable="selectable"
      gap="sm"
    >
      <ListRows :items="threads" v-slot="{ item, value }">
        <ListRow :value="value" class="py-2.5">
          <ListCell>
            <Avatar :label="item.from" size="lg" />
          </ListCell>
          <ListCell class="gap-2">
            <span class="shrink-0 text-base-medium text-ink-gray-8">{{
              item.from
            }}</span>
            <span class="truncate text-base text-ink-gray-5">{{
              item.subject
            }}</span>
          </ListCell>
          <ListCell>
            <span class="text-sm text-ink-gray-5">{{ item.time }}</span>
          </ListCell>
        </ListRow>
      </ListRows>
    </List>
  </div>
</template>
