<script setup lang="ts">
import { ref } from 'vue'
import { Avatar, Button } from 'frappe-ui'
import { List, ListRow, ListCell, ListRows } from 'frappe-ui/list'
import face4 from './assets/face-4.png'
import face5 from './assets/face-5.png'
import face7 from './assets/face-7.png'
import face9 from './assets/face-9.png'
import face11 from './assets/face-11.png'

const threads = [
  {
    name: '1',
    from: 'Jenny Wilson',
    face: face9,
    subject: 'Weekly sync notes',
    time: '9:24 AM',
  },
  {
    name: '2',
    from: 'Mariana Rodriguez',
    face: face5,
    subject: 'New onboarding mockups',
    time: '8:02 AM',
  },
  {
    name: '3',
    from: 'Sophie Chen',
    face: face11,
    subject: 'Q3 hiring plan',
    time: 'Yesterday',
  },
  {
    name: '4',
    from: 'David Lee',
    face: face7,
    subject: 'Search incident review',
    time: 'Mon',
  },
  {
    name: '5',
    from: 'Liam Brown',
    face: face4,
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
    <!-- 4px between rows instead of the default 2px. Click a row to open
         it (v-model:active); Select switches row clicks to selection. -->
    <List
      v-model:active="openId"
      v-model:selection="selection"
      :selectable="selectable"
      gap="sm"
    >
      <ListRows :items="threads" v-slot="{ item, value }">
        <ListRow :value="value" class="py-2.5">
          <ListCell>
            <Avatar :image="item.face" :label="item.from" size="lg" />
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
