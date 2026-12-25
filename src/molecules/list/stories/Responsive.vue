<script setup lang="ts">
import { Avatar } from 'frappe-ui'
import {
  List,
  ListCell,
  ListHeader,
  ListHeaderCell,
  ListRow,
  ListRows,
} from 'frappe-ui/list'
import { leads, statusDot } from './leads'
</script>

<template>
  <!-- The list keeps every column at a readable width (min-w) and the box
       around it scrolls sideways when the screen is narrower than that. -->
  <div
    class="mx-auto w-full max-w-[375px] overflow-x-auto rounded-6 border border-outline-gray-1 py-3"
  >
    <List
      class="min-w-[39rem] list-row-px-4"
      :columns="['minmax(0,1fr)', '9rem', '8rem', '7.5rem']"
      :row-height="40"
    >
      <ListHeader>
        <ListHeaderCell>Name</ListHeaderCell>
        <ListHeaderCell>Organisation</ListHeaderCell>
        <ListHeaderCell>Status</ListHeaderCell>
        <ListHeaderCell>Last modified</ListHeaderCell>
      </ListHeader>
      <ListRows :items="leads" v-slot="{ item: lead }">
        <ListRow>
          <ListCell class="gap-2">
            <Avatar size="sm" :image="lead.face" :label="lead.person" />
            <span class="truncate text-base-medium text-ink-gray-8">{{
              lead.person
            }}</span>
          </ListCell>
          <ListCell class="gap-2">
            <Avatar
              size="sm"
              shape="square"
              :image="lead.logo"
              :label="lead.org"
            />
            <span class="truncate text-base text-ink-gray-6">{{
              lead.org
            }}</span>
          </ListCell>
          <ListCell class="gap-2">
            <span
              class="flex size-4 items-center justify-center"
              aria-hidden="true"
            >
              <span
                class="size-1.5 rounded-full"
                :class="statusDot[lead.status]"
              />
            </span>
            <span class="truncate text-base text-ink-gray-6">{{
              lead.status
            }}</span>
          </ListCell>
          <ListCell>
            <span class="truncate text-base text-ink-gray-6">{{
              lead.modified
            }}</span>
          </ListCell>
        </ListRow>
      </ListRows>
    </List>
  </div>
</template>
