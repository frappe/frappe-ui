<script setup lang="ts">
import { ref } from 'vue'
import { Avatar } from 'frappe-ui'
import {
  List,
  ListCell,
  ListGroup,
  ListHeader,
  ListHeaderCell,
  ListRow,
  ListRows,
} from 'frappe-ui/list'
import github from './assets/logo-github.png'
import gumroad from './assets/logo-gumroad.png'
import cooper from './assets/logo-cooper.png'
import hourglass from './assets/logo-hourglass.png'
import dropbox from './assets/logo-dropbox.png'
import miro from './assets/logo-miro.png'
import zapier from './assets/logo-zapier.png'
import figma from './assets/logo-figma.png'
import metalab from './assets/logo-metalab.png'

type Stage = 'Qualification' | 'Demo' | 'Proposal'

const stageColor: Record<Stage, string> = {
  Qualification: 'fill-surface-gray-6',
  Demo: 'fill-surface-blue-6',
  Proposal: 'fill-surface-amber-6',
}

const groups = ref([
  {
    stage: 'Qualification' as Stage,
    open: true,
    deals: [
      {
        id: '1',
        org: 'Github',
        logo: github,
        amount: '₹ 4,70,000',
        email: 'hannah@example.com',
      },
      {
        id: '2',
        org: 'Gumroad',
        logo: gumroad,
        amount: '₹ 6,20,000',
        email: 'nora@example.com',
      },
      {
        id: '3',
        org: 'Cooper',
        logo: cooper,
        amount: '₹ 5,90,000',
        email: 'olivia@example.com',
      },
      {
        id: '4',
        org: 'Hourglass',
        logo: hourglass,
        amount: '₹ 2,15,000',
        email: 'emile@example.com',
      },
    ],
  },
  {
    stage: 'Demo' as Stage,
    open: true,
    deals: [
      {
        id: '5',
        org: 'Dropbox',
        logo: dropbox,
        amount: '₹ 11,40,000',
        email: 'marcus@example.com',
      },
      {
        id: '6',
        org: 'Miro',
        logo: miro,
        amount: '₹ 8,75,000',
        email: 'lena@example.com',
      },
      {
        id: '7',
        org: 'Zapier',
        logo: zapier,
        amount: '₹ 3,30,000',
        email: 'theo@example.com',
      },
    ],
  },
  {
    stage: 'Proposal' as Stage,
    open: false,
    deals: [
      {
        id: '8',
        org: 'Figma',
        logo: figma,
        amount: '₹ 18,50,000',
        email: 'clara@example.com',
      },
      {
        id: '9',
        org: 'Metalab',
        logo: metalab,
        amount: '₹ 9,20,000',
        email: 'jonas@example.com',
      },
    ],
  },
])

const selection = ref<string[]>([])
</script>

<template>
  <div class="w-full overflow-x-auto">
    <List
      v-model:selection="selection"
      class="min-w-[40rem] list-row-px-2"
      :columns="['minmax(0,1fr)', '8rem', '8rem', '12rem']"
      :row-height="40"
      selectable="long-press"
    >
      <ListHeader>
        <ListHeaderCell>Organisation</ListHeaderCell>
        <ListHeaderCell>Amount</ListHeaderCell>
        <ListHeaderCell>Status</ListHeaderCell>
        <ListHeaderCell>Email</ListHeaderCell>
      </ListHeader>
      <ListGroup
        v-for="group in groups"
        :key="group.stage"
        v-model:open="group.open"
        :label="group.stage"
        class="mt-4"
        collapsible
      >
        <template #label>
          <span
            class="flex items-center gap-2 text-p-base-medium text-ink-gray-9"
          >
            Status -
            <span class="flex items-center gap-1">
              <svg
                viewBox="0 0 16 16"
                class="size-4"
                :class="stageColor[group.stage]"
                aria-hidden="true"
              >
                <path
                  fill-rule="evenodd"
                  d="M8 2a6 6 0 1 1 0 12A6 6 0 0 1 8 2Zm0 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"
                />
              </svg>
              {{ group.stage }}
            </span>
          </span>
        </template>
        <ListRows :items="group.deals" v-slot="{ item: deal, value }">
          <ListRow :value="value">
            <ListCell class="gap-2">
              <Avatar
                size="sm"
                shape="square"
                :image="deal.logo"
                :label="deal.org"
              />
              <span class="truncate text-base-medium text-ink-gray-8">{{
                deal.org
              }}</span>
            </ListCell>
            <ListCell>
              <span class="text-base text-ink-gray-6">{{ deal.amount }}</span>
            </ListCell>
            <ListCell class="gap-1">
              <svg
                viewBox="0 0 16 16"
                class="size-4 shrink-0"
                :class="stageColor[group.stage]"
                aria-hidden="true"
              >
                <path
                  fill-rule="evenodd"
                  d="M8 2a6 6 0 1 1 0 12A6 6 0 0 1 8 2Zm0 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"
                />
              </svg>
              <span class="text-base text-ink-gray-6">{{ group.stage }}</span>
            </ListCell>
            <ListCell>
              <span class="truncate text-base text-ink-gray-6">{{
                deal.email
              }}</span>
            </ListCell>
          </ListRow>
        </ListRows>
      </ListGroup>
    </List>
  </div>
</template>
