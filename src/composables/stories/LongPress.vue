<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { BottomSheet, Button, Checkbox, useLongPress } from 'frappe-ui'

const people = [
  { name: 'Ananya Iyer', company: 'Northwind Labs' },
  { name: 'Rahul Mehta', company: 'Brightpath Logistics' },
  { name: 'Sofia Marques', company: 'Lumen Health' },
  { name: 'Daniel Okafor', company: 'Kite Finance' },
  { name: 'Mei Tanaka', company: 'Harbor & Co' },
]

const selecting = ref(false)
const selected = ref<string[]>([])
const lastTap = ref('')
const sheetOpen = ref(false)

// One listener for the whole list: the row comes from the event target.
const list = useTemplateRef<HTMLElement>('list')
useLongPress(list, (event) => {
  const row = (event.target as Element).closest<HTMLElement>('[data-name]')
  if (!row?.dataset.name) return
  selecting.value = true
  toggle(row.dataset.name)
})

// A component ref goes in as a getter for its element.
const actions = useTemplateRef('actions')
useLongPress(
  () => actions.value?.$el,
  () => (sheetOpen.value = true),
)

function tap(name: string) {
  if (selecting.value) toggle(name)
  else lastTap.value = `Opened ${name}`
}

function toggle(name: string) {
  selected.value = selected.value.includes(name)
    ? selected.value.filter((n) => n !== name)
    : [...selected.value, name]
}

function endSelecting() {
  selecting.value = false
  selected.value = []
}
</script>

<template>
  <div class="flex w-full max-w-[390px] flex-col gap-4">
    <div class="flex items-center gap-2">
      <span class="flex-1 text-base font-medium text-ink-gray-9">
        {{ selecting ? `${selected.length} selected` : 'People' }}
      </span>
      <Button
        :label="selecting ? 'Done' : 'Select'"
        @click="selecting ? endSelecting() : (selecting = true)"
      />
    </div>

    <ul ref="list" class="flex flex-col">
      <li v-for="person in people" :key="person.name">
        <button
          type="button"
          :data-name="person.name"
          class="flex w-full items-center gap-3 border-b border-outline-gray-1 px-1 py-2.5 text-start active:bg-surface-gray-2"
          @click="tap(person.name)"
        >
          <Checkbox
            v-if="selecting"
            class="pointer-events-none"
            tabindex="-1"
            :model-value="selected.includes(person.name)"
          />
          <span class="flex min-w-0 flex-col">
            <span class="truncate text-base font-medium text-ink-gray-9">
              {{ person.name }}
            </span>
            <span class="truncate text-sm text-ink-gray-6">
              {{ person.company }}
            </span>
          </span>
        </button>
      </li>
    </ul>

    <div class="flex items-center gap-3">
      <Button
        ref="actions"
        label="Tap or hold"
        icon-left="lucide-ellipsis"
        @click="lastTap = 'Tapped the button'"
      />
      <span class="text-sm text-ink-gray-6" aria-live="polite">
        {{ lastTap || 'Hold a row to select it.' }}
      </span>
    </div>

    <BottomSheet v-model:open="sheetOpen" title="Actions">
      <div class="flex flex-col p-2 pb-8">
        <button
          v-for="option in ['Rename', 'Duplicate', 'Delete']"
          :key="option"
          class="rounded-4 px-3 py-2.5 text-start text-p-base text-ink-gray-8 hover:bg-surface-gray-2"
          @click="sheetOpen = false"
        >
          {{ option }}
        </button>
      </div>
    </BottomSheet>
  </div>
</template>
