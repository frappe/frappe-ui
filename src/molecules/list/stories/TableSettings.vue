<script setup lang="ts">
import { ref } from 'vue'
import { Avatar, Badge, Dropdown, Select, Switch } from 'frappe-ui'
import {
  List,
  ListCell,
  ListHeader,
  ListHeaderCell,
  ListRows,
  ListRow,
} from 'frappe-ui/list'
import face8 from './assets/face-8.png'
import face11 from './assets/face-11.png'

const roleOptions = ['Admin', 'Editor', 'Member', 'Guest'].map((role) => ({
  label: role,
  value: role,
}))

const members = ref([
  {
    name: 'Jayaprakash',
    email: 'jayaprakash@example.com',
    face: face8,
    role: 'Member',
    notify: true,
    inactive: false,
  },
  {
    name: 'Ella Thompson',
    email: 'ellathompson@example.com',
    face: face11,
    role: 'Admin',
    notify: true,
    inactive: false,
  },
  {
    name: 'Olivia Martinez',
    email: 'oliviamartinez@example.com',
    face: face11,
    role: 'Member',
    notify: false,
    inactive: false,
  },
  {
    name: 'Ryan Scott',
    email: 'ryanscott@example.com',
    face: face8,
    role: 'Guest',
    notify: false,
    inactive: false,
  },
  {
    name: 'Emma Brown',
    email: 'emma.b@example.com',
    role: 'Editor',
    notify: false,
    inactive: true,
  },
])

function memberActions(name: string) {
  return [
    { label: 'Resend invite', icon: 'lucide-mail', onClick: () => {} },
    {
      label: `Remove ${name}`,
      icon: 'lucide-trash-2',
      theme: 'red' as const,
      onClick: () =>
        (members.value = members.value.filter((m) => m.name !== name)),
    },
  ]
}
</script>

<template>
  <!-- Every row holds its own controls, so the rows are static: no hover,
       nothing to click but the controls. The avatar has its own first
       column, so the inset dividers start at the name. -->
  <List
    class="w-full"
    divider="inset"
    :columns="{
      base: ['2rem', 'minmax(0,1fr)', '6.25rem', '2.5rem'],
      sm: ['2rem', 'minmax(0,1fr)', '6.25rem', '4.5rem', '2.5rem'],
    }"
  >
    <ListHeader>
      <ListHeaderCell class="col-span-2">Name</ListHeaderCell>
      <!-- The ghost Select insets its value by 8px; the label follows. -->
      <ListHeaderCell class="pl-2">Role</ListHeaderCell>
      <ListHeaderCell class="max-sm:hidden">Notify</ListHeaderCell>
      <ListHeaderCell><span class="sr-only">Actions</span></ListHeaderCell>
    </ListHeader>
    <ListRows :items="members" v-slot="{ item: member }">
      <ListRow class="py-3">
        <ListCell>
          <Avatar
            size="xl"
            :image="member.face"
            :label="member.name"
            :class="member.inactive && 'opacity-50'"
          />
        </ListCell>
        <ListCell>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="truncate text-base-medium text-ink-gray-7">{{
                member.name
              }}</span>
              <Badge v-if="member.inactive" size="sm">Inactive</Badge>
            </div>
            <p class="mt-0.5 truncate text-p-base text-ink-gray-5">
              {{ member.email }}
            </p>
          </div>
        </ListCell>
        <ListCell>
          <Select
            v-model="member.role"
            class="w-full"
            variant="ghost"
            :options="roleOptions"
            :aria-label="`Role for ${member.name}`"
          />
        </ListCell>
        <ListCell class="max-sm:hidden">
          <Switch
            v-model="member.notify"
            size="sm"
            :aria-label="`Notify ${member.name}`"
          />
        </ListCell>
        <ListCell class="justify-end">
          <Dropdown
            :options="memberActions(member.name)"
            :button="{
              variant: 'ghost',
              icon: 'lucide-ellipsis',
              label: `Actions for ${member.name}`,
            }"
            align="end"
          />
        </ListCell>
      </ListRow>
    </ListRows>
  </List>
</template>
