<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { SidebarItem, SidebarSection } from 'frappe-ui'
import { byId } from '../state'

const route = useRoute()
// Which location the current page belongs to. A folder takes its place from where it lives.
const current = computed(() => {
  const name = String(route.name)
  if (['personal', 'shared', 'recent', 'starred', 'trash'].includes(name))
    return name
  if (name === 'folder') {
    const folder = byId(String(route.params.id))
    if (!folder) return 'personal'
    if (folder.state === 'Trashed') return 'trash'
    return folder.space === 'shared' ? 'shared' : 'personal'
  }
  return null
})
</script>

<template>
  <div>
    <SidebarSection label="Locations" class="[div&]:mt-0">
      <SidebarItem
        label="My files"
        icon="lucide-folder"
        route="/"
        :active="current === 'personal'"
      />
    </SidebarSection>
    <SidebarSection label="Views" class="[div&]:mt-4">
      <SidebarItem
        label="Shared with me"
        icon="lucide-users"
        route="/shared-with-me"
        :active="current === 'shared'"
      />
      <SidebarItem
        label="Recent"
        icon="lucide-clock-3"
        route="/recent"
        :active="current === 'recent'"
      />
      <SidebarItem
        label="Starred"
        icon="lucide-star"
        route="/starred"
        :active="current === 'starred'"
      />
      <SidebarItem
        label="Trash"
        icon="lucide-trash-2"
        route="/trash"
        :active="current === 'trash'"
      />
    </SidebarSection>
  </div>
</template>
