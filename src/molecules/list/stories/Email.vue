<script setup lang="ts">
import { ref } from 'vue'
import { Avatar } from 'frappe-ui'
import { List, ListRow, ListCell } from 'frappe-ui/list'
import sandeep from './assets/large-avatar-1.png'
import support from './assets/large-avatar-2.png'
import product from './assets/large-avatar-3.png'
import hr from './assets/large-avatar-4.png'

const mails = [
  {
    id: '1',
    sender: 'Sandeep Prabhakaran',
    avatar: sandeep,
    subject: 'Package Update',
    to: 'To: Jonathan Higgins, sandeep@timeless.co, +4',
    preview:
      'Hi, good morning. We are writing to let you know about recent updates to our inventory package that may affect your current and future orders.',
    date: '21 Jun',
    unread: true,
  },
  {
    id: '2',
    sender: 'Support',
    avatar: support,
    subject: 'System Maintenance Notice',
    to: 'To: All Users, support@timeless.co, +10',
    preview:
      'Our systems will undergo scheduled maintenance on 25 June from 1 AM to 5 AM UTC. During this period, some services may be unavailable.',
    date: '22 Jun',
    unread: true,
  },
  {
    id: '3',
    sender: 'Product',
    avatar: product,
    subject: 'New Feature Release',
    to: 'To: Product Team, dev@timeless.co, +8',
    preview:
      'We are excited to announce the launch of our new analytics dashboard, with deeper insights and real-time charts. Training sessions start next week.',
    date: '23 Jun',
    unread: false,
  },
  {
    id: '4',
    sender: 'HR',
    avatar: hr,
    subject: 'Holiday Schedule Update',
    to: 'To: All Employees, hr@timeless.co, +15',
    preview:
      'Please note the revised holiday schedule for the upcoming quarter. Review the updated calendar attached and plan accordingly.',
    date: '24 Jun',
    unread: false,
  },
  {
    id: '5',
    sender: 'Security',
    subject: 'Security Alert',
    to: 'To: IT Department, security@timeless.co, +5',
    preview:
      'A vulnerability was found in our sign-in module. Patch it right away and confirm once it is done.',
    date: '25 Jun',
    unread: false,
  },
]

const opened = ref<string>()
</script>

<template>
  <List class="w-full list-row-px-5" :columns="['auto', 'minmax(0,1fr)']">
    <ListRow
      v-for="mail in mails"
      :key="mail.id"
      class="py-4"
      @click="opened = mail.id"
    >
      <ListCell class="self-start">
        <Avatar size="xl" :image="mail.avatar" :label="mail.sender" />
      </ListCell>
      <ListCell>
        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <div class="flex items-baseline gap-2">
            <p class="min-w-0 flex-1 truncate text-base-medium text-ink-gray-9">
              {{ mail.subject }}
            </p>
            <span
              v-if="mail.unread"
              class="size-1.5 shrink-0 self-center rounded-full bg-surface-blue-5"
              aria-label="Unread"
            />
            <span class="shrink-0 text-base text-ink-gray-5">{{
              mail.date
            }}</span>
          </div>
          <p class="truncate text-p-base text-ink-gray-6">{{ mail.to }}</p>
          <p class="truncate text-p-base text-ink-gray-6">{{ mail.preview }}</p>
        </div>
      </ListCell>
    </ListRow>
  </List>
</template>
