<script setup lang="ts">
import { ref } from 'vue'
import { Avatar, Badge, Button, Dropdown } from 'frappe-ui'
import { List, ListRow, ListCell } from 'frappe-ui/list'
import thumbCampsite from './assets/thumb-campsite.png'
import thumbMishmash from './assets/thumb-mishmash.png'
import thumbFledge from './assets/thumb-fledge.png'
import thumbSupermarket from './assets/thumb-supermarket.png'
import thumbMountMedia from './assets/thumb-mount-media.png'
import avatarCampsite from './assets/avatar-campsite.png'
import avatarMishmash from './assets/avatar-mishmash.png'
import avatarFledge from './assets/avatar-fledge.png'

type Status = 'Published' | 'Draft' | 'Archived'

const sites = ref([
  {
    id: 'campsite',
    title: 'Campsite',
    isNew: true,
    url: 'campsite.builder.io',
    edited: 'Edited 2 hours ago',
    status: 'Published' as Status,
    thumbnail: thumbCampsite,
    owner: { name: 'Faris Ansari', image: avatarCampsite },
  },
  {
    id: 'mishmash',
    title: 'Mishmash',
    url: 'timeless.frappe.builder.io',
    edited: 'Edited 2 hours ago',
    status: 'Draft' as Status,
    thumbnail: thumbMishmash,
    owner: { name: 'Samantha Lee', image: avatarMishmash },
  },
  {
    id: 'fledge',
    title: 'Fledge',
    url: 'tickets.fledge.builder.io',
    edited: 'Edited 1 hour ago',
    status: 'Published' as Status,
    thumbnail: thumbFledge,
    owner: { name: 'Jayaprakash', image: avatarFledge },
  },
  {
    id: 'supermarket',
    title: 'Supermarket',
    url: 'cloud.supermarket.builder.io',
    edited: 'Edited 3 hours ago',
    status: 'Archived' as Status,
    thumbnail: thumbSupermarket,
    owner: { name: 'Nina' },
  },
  {
    id: 'mount-media',
    title: 'Mount media',
    url: 'solstice.events.builder.io',
    edited: 'Edited 5 hours ago',
    status: 'Draft' as Status,
    thumbnail: thumbMountMedia,
    owner: { name: 'Faris Ansari', image: avatarCampsite },
  },
])

const opened = ref<string>()

function siteActions(id: string) {
  return [
    {
      label: 'Open',
      icon: 'lucide-external-link',
      onClick: () => (opened.value = id),
    },
    { label: 'Duplicate', icon: 'lucide-copy', onClick: () => {} },
    { label: 'Archive', icon: 'lucide-archive', onClick: () => {} },
    {
      label: 'Delete',
      icon: 'lucide-trash-2',
      theme: 'red' as const,
      onClick: () => (sites.value = sites.value.filter((s) => s.id !== id)),
    },
  ]
}
</script>

<template>
  <!-- Rows open a site and also hold a menu, so they stay static: a
       stretched button opens the site, and the ⋯ button sits above it with
       `relative`. `hoverable` gives the static rows their hover fill. -->
  <List class="w-full list-gap-4" divider="full">
    <ListRow v-for="site in sites" :key="site.id" class="py-3" hoverable>
      <ListCell class="self-start">
        <img
          :src="site.thumbnail"
          alt=""
          class="h-20 w-35 rounded-4 object-cover shadow-sm"
        />
      </ListCell>
      <ListCell>
        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <button
            type="button"
            class="absolute inset-0 sm:rounded-5"
            :aria-label="`Open ${site.title}`"
            @click="opened = site.id"
          />
          <p class="flex min-w-0 items-baseline gap-1">
            <span class="truncate text-lg-medium text-ink-gray-7">{{
              site.title
            }}</span>
            <span v-if="site.isNew" class="shrink-0 text-base text-ink-gray-5"
              >· New</span
            >
          </p>
          <p class="flex items-center gap-2 text-p-base text-ink-gray-6">
            <span
              class="lucide-globe size-4 shrink-0 text-ink-gray-7"
              aria-hidden="true"
            />
            <span class="truncate">{{ site.url }}</span>
          </p>
          <p class="mt-4 flex h-6 items-center gap-2 text-base text-ink-gray-7">
            {{ site.edited }} ·
            <Badge
              :theme="site.status === 'Published' ? 'green' : 'gray'"
              variant="subtle"
              size="lg"
            >
              {{ site.status }}
            </Badge>
          </p>
        </div>
      </ListCell>
      <ListCell class="h-6 gap-2 self-start">
        <Avatar size="md" :image="site.owner.image" :label="site.owner.name" />
        <Dropdown :options="siteActions(site.id)" align="end">
          <Button
            class="relative"
            variant="ghost"
            size="xs"
            icon="lucide-ellipsis"
            :label="`More actions for ${site.title}`"
          />
        </Dropdown>
      </ListCell>
    </ListRow>
  </List>
</template>
