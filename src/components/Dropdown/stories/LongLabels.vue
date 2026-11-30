<script setup lang="ts">
import { Dropdown, type DropdownOptions } from 'frappe-ui'

const projects: DropdownOptions = [
  {
    label: 'Move to Customer Onboarding and Implementation Tracking',
    icon: 'lucide-folder',
  },
  {
    label: 'Move to Quarterly Finance Review and Budget Approvals',
    icon: 'lucide-folder',
    description: 'Owned by the head of finance and the regional controllers',
  },
  {
    label: 'More projects',
    icon: 'lucide-folders',
    submenu: [
      { label: 'Website Redesign for the Spring Product Launch Campaign' },
      { label: 'Internal Tools' },
    ],
  },
]
</script>

<template>
  <div class="flex flex-wrap justify-center gap-3">
    <Dropdown :options="projects" :button="{ label: 'Grows to fit' }" />
    <Dropdown
      class="[--menu-max-width:18rem]"
      :options="projects"
      :button="{ label: 'Capped at 18rem' }"
    />
  </div>
</template>
