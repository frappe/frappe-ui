<script setup>
import { ref } from 'vue'
import { Breadcrumbs, Button, PageHeader, TabButtons } from 'frappe-ui'
import { deals, emptyKind, list, shown } from '../lib/deals'
import DealNewDialog from './DealNewDialog.vue'
import DealsBoard from './DealsBoard.vue'
import DealsEmpty from './DealsEmpty.vue'
import DealsRows from './DealsRows.vue'
import DealsSelectionBar from './DealsSelectionBar.vue'
import DealsToolbar from './DealsToolbar.vue'

// The pipeline: a Board / List switch over the same deals. The board keeps its
// own look and its drag; the list is a table with a search, filters and sort.
const newOpen = ref(false)
</script>

<template>
  <PageHeader>
    <Breadcrumbs :items="[{ label: 'Deals' }]" />
    <div class="flex items-center gap-2">
      <TabButtons
        v-model="list.view"
        :options="[
          { label: 'Board', value: 'Board' },
          { label: 'List', value: 'List' },
        ]"
      />
      <template v-if="list.view === 'Board'">
        <Button
          class="max-sm:hidden"
          label="Filter"
          icon-left="lucide-list-filter"
        />
        <Button
          class="max-sm:hidden"
          label="Sort"
          icon-left="lucide-arrow-down-up"
        />
      </template>
      <Button
        class="max-sm:hidden"
        variant="solid"
        theme="gray"
        label="New deal"
        icon-left="lucide-plus"
        @click="newOpen = true"
      />
      <Button
        class="sm:hidden"
        variant="solid"
        theme="gray"
        icon="lucide-plus"
        aria-label="New deal"
        @click="newOpen = true"
      />
    </div>
  </PageHeader>

  <DealsEmpty v-if="!deals.length" kind="First use" @new="newOpen = true" />
  <DealsBoard v-else-if="list.view === 'Board'" />
  <div v-else class="w-full px-3 pb-24 sm:px-5">
    <DealsToolbar />
    <div class="mt-4">
      <DealsEmpty v-if="emptyKind" :kind="emptyKind" />
      <DealsRows v-else :rows="shown" />
    </div>
  </div>

  <DealsSelectionBar />
  <DealNewDialog v-model:open="newOpen" />
</template>
