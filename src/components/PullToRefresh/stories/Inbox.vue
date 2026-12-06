<script setup lang="ts">
import { ref } from 'vue'
import { PullToRefresh } from 'frappe-ui'

const senders = ['Asha Rao', 'Diego Ruiz', 'Mei Lin', 'Omar Haddad', 'Sara Kim']
const messages = ref(
  [
    'Quarterly report is ready for review',
    'Can we move the call to Thursday?',
    'Invoice #2041 paid',
    'New lead from the pricing page',
    'Shipment left the warehouse',
    'Re: onboarding checklist',
    'Your export has finished',
    'Feedback on the new dashboard',
  ].map((subject, index) => ({
    id: index,
    sender: senders[index % senders.length],
    subject,
  })),
)

let nextId = messages.value.length

async function reload() {
  await new Promise((resolve) => setTimeout(resolve, 1200))
  messages.value.unshift({
    id: nextId,
    sender: senders[nextId % senders.length],
    subject: `New message ${nextId}`,
  })
  nextId++
}
</script>

<template>
  <div
    class="flex h-96 w-full max-w-sm flex-col rounded-6 border border-outline-gray-1 bg-surface-base"
  >
    <div
      class="shrink-0 border-b border-outline-gray-1 px-4 py-3 text-lg-semibold text-ink-gray-9"
    >
      Inbox
    </div>
    <PullToRefresh class="min-h-0 flex-1" @refresh="reload">
      <ul>
        <li
          v-for="message in messages"
          :key="message.id"
          class="border-b border-outline-gray-1 px-4 py-3 last:border-b-0"
        >
          <div class="text-base-medium text-ink-gray-8">
            {{ message.sender }}
          </div>
          <div class="text-p-sm text-ink-gray-5">{{ message.subject }}</div>
        </li>
      </ul>
    </PullToRefresh>
  </div>
</template>
