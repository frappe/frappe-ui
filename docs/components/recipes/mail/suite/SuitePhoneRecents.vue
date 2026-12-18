<script setup lang="ts">
import { Button, ItemListRow } from 'frappe-ui'
import SuiteSearchEmpty from './SuiteSearchEmpty.vue'
import {
  clearRecents,
  forgetRecent,
  recentLabel,
  recents,
  useSearchNav,
  type Recent,
} from './search'

// Phone: with nothing typed, the searches you made before.
const nav = useSearchNav()
const use = (r: Recent) => nav.replace(r.text, r.filters)
</script>

<template>
  <div class="min-h-0 flex-1 overflow-y-auto px-4 py-3">
    <template v-if="recents.length">
      <div class="flex h-8 items-center justify-between">
        <h2 class="text-xs-semibold text-ink-gray-5">Recent searches</h2>
        <Button variant="ghost" size="sm" label="Clear" @click="clearRecents" />
      </div>
      <div
        v-for="(r, i) in recents"
        :key="i"
        class="flex h-11 items-center gap-1"
      >
        <ItemListRow
          as="button"
          type="button"
          size="lg"
          class="h-full min-w-0 flex-1 text-left [button&]:gap-3 [button&]:px-0"
          @click="use(r)"
        >
          <template #prefix>
            <span
              class="lucide-history size-4 shrink-0 text-ink-gray-6"
              aria-hidden="true"
            />
          </template>
          <span class="block truncate text-base text-ink-gray-8">{{
            recentLabel(r)
          }}</span>
        </ItemListRow>
        <Button
          variant="ghost"
          size="sm"
          icon="lucide-x"
          label="Forget this search"
          @click="forgetRecent(r)"
        />
      </div>
    </template>
    <SuiteSearchEmpty v-else text="" :filtered="false" idle />
  </div>
</template>
