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
  <!-- Narrow: name and organisation. From md the status joins, from lg the
       last-modified date. Dropping a track never hides its cells on its own,
       so each optional header cell and row cell carries the same class. -->
  <List
    class="w-full list-row-px-2"
    :columns="{
      base: ['minmax(0,1fr)', '8rem'],
      md: ['minmax(0,1fr)', '9rem', '8rem'],
      lg: ['minmax(0,1fr)', '9rem', '8rem', '7.5rem'],
    }"
    :row-height="40"
  >
    <ListHeader>
      <ListHeaderCell>Name</ListHeaderCell>
      <ListHeaderCell>Organisation</ListHeaderCell>
      <ListHeaderCell class="max-md:hidden">Status</ListHeaderCell>
      <ListHeaderCell class="max-lg:hidden">Last modified</ListHeaderCell>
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
          <span class="truncate text-base text-ink-gray-6">{{ lead.org }}</span>
        </ListCell>
        <ListCell class="gap-2 max-md:hidden">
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
        <ListCell class="max-lg:hidden">
          <span class="truncate text-base text-ink-gray-6">{{
            lead.modified
          }}</span>
        </ListCell>
      </ListRow>
    </ListRows>
  </List>
</template>
