<script setup>
import { ref } from 'vue'
import { Avatar, Tag } from 'frappe-ui'

const avatarFor = (email) => `https://i.pravatar.cc/80?u=${email}`

const recipients = ref([
  {
    email: 'jane@example.com',
    name: 'Jane Cooper',
    image: avatarFor('jane@example.com'),
  },
  {
    email: 'rahul@example.com',
    name: 'Rahul Mehta',
    image: avatarFor('rahul@example.com'),
  },
  { email: 'sara@example.com', name: 'Sara Khan', image: '' },
])
const draft = ref('')

function add() {
  const email = draft.value.trim().replace(/,$/, '')
  if (email && !recipients.value.some((r) => r.email === email)) {
    recipients.value.push({ email, name: email, image: '' })
  }
  draft.value = ''
}

function remove(email) {
  recipients.value = recipients.value.filter((r) => r.email !== email)
}

function onKeydown(e) {
  if (e.key === 'Enter' || e.key === ',') {
    e.preventDefault()
    add()
  } else if (e.key === 'Backspace' && !draft.value) {
    recipients.value.pop()
  }
}
</script>

<template>
  <div
    class="flex w-full max-w-[560px] items-start gap-2 rounded-4 border border-outline-gray-2 bg-surface-base px-3 py-2 hover:border-outline-gray-3 focus-within:border-outline-gray-4 focus-within:shadow-sm"
  >
    <span class="pt-1 text-sm text-ink-gray-5">To</span>
    <div class="flex min-w-0 flex-1 flex-wrap items-center gap-1">
      <Tag
        v-for="person in recipients"
        :key="person.email"
        :label="person.name"
        dismissible
        @dismiss="remove(person.email)"
      >
        <template #prefix>
          <Avatar
            :image="person.image"
            :label="person.name"
            size="xs"
            theme="blue"
            class="me-0.5"
          />
        </template>
      </Tag>
      <input
        v-model="draft"
        class="h-6 min-w-24 flex-1 border-0 bg-transparent p-0 text-sm text-ink-gray-8 placeholder:text-ink-gray-4 focus:ring-0"
        placeholder="Add people"
        aria-label="Add recipient"
        @keydown="onKeydown"
        @blur="add"
      />
    </div>
  </div>
</template>
