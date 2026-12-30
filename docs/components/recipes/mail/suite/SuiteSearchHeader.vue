<script setup lang="ts">
import { Badge, Button } from 'frappe-ui'
import { chipLabel, searchUi, useSearchNav } from './search'

// Above the results list once a search is committed: the search as asked.
// Clicking the field or a chip reopens the dialog with this search in it.
const nav = useSearchNav()
const query = nav.query

const open = () => {
  searchUi.preset = null
  searchUi.open = true
}
const remove = (i: number) =>
  nav.replace(
    query.value.text,
    query.value.filters.filter((_, k) => k !== i),
  )
const clear = () => nav.replace(query.value.text, [])
</script>

<template>
  <div class="shrink-0">
    <div class="flex h-12 items-center border-b border-outline-gray-1 px-5">
      <Button
        variant="outline"
        class="w-full [button&]:justify-start"
        :class="query.text ? '' : '[button&]:text-ink-gray-5'"
        icon-left="lucide-search"
        :label="query.text || 'Search'"
        aria-label="Edit search"
        @click="open"
      />
    </div>
    <div
      v-if="query.filters.length"
      class="flex flex-wrap items-center gap-1.5 border-b border-outline-gray-1 px-5 py-2.5"
    >
      <Badge
        v-for="(f, i) in query.filters"
        :key="f.op"
        size="lg"
        variant="subtle"
        theme="gray"
        class="gap-0.5 [span&]:h-7 [span&]:rounded-4 [span&]:pl-2 [span&]:pr-1 [span&]:text-xs [span&]:text-ink-gray-8"
      >
        <button type="button" class="max-w-48 truncate" @click="open">
          {{ chipLabel(f) }}
        </button>
        <template #suffix>
          <Button
            variant="ghost"
            size="xs"
            icon="lucide-x"
            :label="`Remove ${chipLabel(f)}`"
            @click="remove(i)"
          />
        </template>
      </Badge>
      <Button variant="ghost" size="sm" label="Clear all" @click="clear" />
    </div>
  </div>
</template>
