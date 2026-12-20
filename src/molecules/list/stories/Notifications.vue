<script setup lang="ts">
import { ref } from 'vue'
import { Avatar, Badge } from 'frappe-ui'
import { List, ListRow, ListCell } from 'frappe-ui/list'
import adam from './assets/notif-avatar-adam.png'
import james from './assets/notif-avatar-james.png'
import maya from './assets/notif-avatar-maya.png'
import lokesh from './assets/notif-avatar-lokesh.png'
import sophia from './assets/notif-avatar-sophia.png'
import courseThumb from './assets/notif-course-thumb.png'
import instructor1 from './assets/notif-instructor-1.png'
import instructor2 from './assets/notif-instructor-2.png'

// A message is a run of parts; `strong` parts are the actor and the object.
type Part = { text: string; strong?: boolean }

const notifications = [
  {
    id: '1',
    actor: 'Adam',
    avatar: adam,
    message: [
      { text: 'Adam', strong: true },
      { text: ' commented on your submission for project 2 in course ' },
      { text: 'Mobile App Development', strong: true },
    ] as Part[],
    time: '2h ago',
    comment: { mention: '@faris,', text: 'great, thanks!' },
  },
  {
    id: '2',
    actor: 'James Cooper',
    avatar: james,
    message: [
      { text: 'James Cooper', strong: true },
      { text: ' mentioned you in a discussion ' },
      { text: 'ERPNext Associate Certification January 2026', strong: true },
    ] as Part[],
    time: '3h ago',
    course: {
      title: 'Production planning and Execution',
      meta: '8 chapters · 18 lessons',
      instructors: 7,
    },
  },
  {
    id: '3',
    actor: 'Maya',
    avatar: maya,
    message: [
      { text: 'Maya', strong: true },
      { text: ' commented on your submission for project 2 in course ' },
      { text: 'Mobile App Development', strong: true },
    ] as Part[],
    time: '7h ago',
    comment: {
      mention: '@faris,',
      text: 'I didn’t understand the second question, could you clarify?',
    },
  },
  {
    id: '4',
    actor: 'Gowthamraj',
    message: [
      { text: 'Gowthamraj', strong: true },
      { text: ' created new batch ' },
      { text: 'Frappe Framework Certification', strong: true },
    ] as Part[],
    time: '2d ago',
  },
  {
    id: '5',
    actor: 'Lokesh',
    avatar: lokesh,
    message: [
      { text: 'Lokesh', strong: true },
      { text: ' posted results for Quiz 1 ' },
      { text: '“Basics of usability”', strong: true },
      { text: ' on your course ' },
      {
        text: 'Full-stack App Development with Frappe Framework',
        strong: true,
      },
    ] as Part[],
    time: '3d ago',
  },
  {
    id: '6',
    actor: 'Sophia',
    avatar: sophia,
    message: [
      { text: 'Sophia', strong: true },
      { text: ' added a new chapter assignment to the course ' },
      { text: 'Web Development Basics', strong: true },
    ] as Part[],
    time: '4d ago',
  },
]

const instructors = [
  { label: 'Priya', image: instructor1 },
  { label: 'Mei', image: instructor2 },
  { label: 'Nikhil' },
]

const opened = ref<string>()
</script>

<template>
  <List class="w-full list-row-px-3.5" :columns="['auto', 'minmax(0,1fr)']">
    <ListRow
      v-for="n in notifications"
      :key="n.id"
      class="py-3.5"
      @click="opened = n.id"
    >
      <!-- The avatar sits at the top once the row has a comment or a card. -->
      <ListCell :class="(n.comment || n.course) && 'self-start'">
        <Avatar size="xl" :image="n.avatar" :label="n.actor" />
      </ListCell>
      <ListCell>
        <div class="flex min-w-0 flex-1 flex-col gap-2">
          <div class="flex items-start gap-1">
            <span class="min-w-0 flex-1 text-p-base text-ink-gray-6">
              <template v-for="(part, i) in n.message" :key="i">
                <span v-if="part.strong" class="font-medium text-ink-gray-9">
                  {{ part.text }}
                </span>
                <template v-else>{{ part.text }}</template>
              </template>
            </span>
            <span class="shrink-0 pt-0.5 text-base text-ink-gray-6">
              {{ n.time }}
            </span>
          </div>

          <span
            v-if="n.comment"
            class="rounded-6 bg-surface-gray-2 px-3 py-2 text-p-base text-ink-gray-7"
          >
            <span class="font-medium text-ink-gray-9">{{
              n.comment.mention
            }}</span>
            {{ n.comment.text }}
          </span>

          <span
            v-if="n.course"
            class="flex gap-2 rounded-6 bg-surface-elevation-2 p-1.5 shadow-sm"
          >
            <img
              :src="courseThumb"
              alt=""
              class="h-15 w-24 shrink-0 rounded-3 object-cover"
            />
            <span class="flex min-w-0 flex-1 flex-col gap-1">
              <span class="flex items-start justify-between gap-1">
                <span class="flex min-w-0 flex-col items-start gap-1">
                  <Badge theme="violet" variant="subtle" size="sm">New</Badge>
                  <span class="truncate text-base-medium text-ink-gray-8">
                    {{ n.course.title }}
                  </span>
                </span>
                <span class="flex shrink-0 items-center gap-2">
                  <span class="text-2xs text-ink-gray-7">
                    {{ n.course.instructors }} instructors
                  </span>
                  <!-- Each face sits on a 2px ring of the card's surface. -->
                  <span class="-m-0.5 flex -space-x-1.5">
                    <span
                      v-for="person in instructors"
                      :key="person.label"
                      class="flex rounded-full bg-surface-elevation-2 p-0.5"
                    >
                      <Avatar
                        size="xs"
                        :image="person.image"
                        :label="person.label"
                      />
                    </span>
                  </span>
                </span>
              </span>
              <span class="truncate text-base text-ink-gray-6">
                {{ n.course.meta }}
              </span>
            </span>
          </span>
        </div>
      </ListCell>
    </ListRow>
  </List>
</template>
