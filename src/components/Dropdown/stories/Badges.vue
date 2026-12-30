<script setup lang="ts">
import { Dropdown } from 'frappe-ui'
import type { DropdownOption } from '../types'
import { ref, computed } from 'vue'

const notifications = ref(true)
const actions = computed<DropdownOption[]>(() => [
  {
    label: 'Approve',
    badge: 'Approved',
    badgeTheme: 'green',
  },
  {
    label: 'Reject',
    badge: 'Rejected',
    badgeTheme: 'red',
  },
  {
    label: 'Submit',
    badge: 'Pending Review',
    badgeTheme: 'amber',
  },
  {
    label: 'Draft',
    badge: 'New',
  },
  {
    label: 'Edit',
  },
  {
    label: 'Settings',
    badge: 'New',
    badgeTheme: 'blue',
    submenu: [{ label: 'General' }, { label: 'Privacy' }],
  },
  {
    label: 'Notifications',
    badge: 'Beta',
    badgeTheme: 'violet',
    switch: true,
    switchValue: notifications.value,
    onClick: (value: boolean) => {
      notifications.value = value
    },
  },
  {
    label: 'Send for Secondary Approval and Verification',
    badge: 'Pending Review',
    badgeTheme: 'amber',
  },
])
</script>

<template>
  <Dropdown
    :options="actions"
    :button="{ label: 'Actions' }"
    class="menu-max-w-72 sm:menu-max-w-96 lg:menu-max-w-none"
  />
</template>
