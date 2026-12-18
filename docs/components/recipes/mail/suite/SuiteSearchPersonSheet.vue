<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Avatar, BottomSheet, FormControl, ItemListRow } from 'frappe-ui'
import { displayName } from './format'
import { contacts } from './search'

// Phone: pick who a search is from or to.
const props = defineProps<{
  open: boolean
  op: 'from' | 'to'
  current: string
}>()
const emit = defineEmits<{
  (event: 'update:open', value: boolean): void
  (event: 'select', value: string): void
}>()

const sheet = computed({
  get: () => props.open,
  set: (v: boolean) => emit('update:open', v),
})
const q = ref('')
watch(
  () => props.open,
  (o) => o && (q.value = ''),
)

const typed = computed(() => q.value.trim())
const list = computed(() =>
  contacts()
    .filter(
      (p) =>
        !typed.value ||
        `${p.name ?? ''} ${p.email}`
          .toLowerCase()
          .includes(typed.value.toLowerCase()),
    )
    .slice(0, 8),
)
const showTyped = computed(
  () =>
    !!typed.value &&
    !list.value.some(
      (p) => p.email.toLowerCase() === typed.value.toLowerCase(),
    ),
)

function pick(value: string) {
  emit('select', value)
  emit('update:open', false)
}
</script>

<template>
  <BottomSheet v-model:open="sheet" :title="op === 'from' ? 'From' : 'To'">
    <div class="flex max-h-[70vh] flex-col gap-2 px-4 pb-4">
      <FormControl
        v-model="q"
        type="text"
        placeholder="Name or address"
        autocomplete="off"
        class="[&_input]:rounded-full"
      >
        <template #prefix>
          <span
            class="lucide-search size-4 text-ink-gray-5"
            aria-hidden="true"
          />
        </template>
      </FormControl>
      <div class="min-h-0 flex-1 overflow-y-auto">
        <ItemListRow
          v-if="!typed"
          as="button"
          type="button"
          size="lg"
          class="h-11 text-left [button&]:gap-3 [button&]:px-2 [button&]:text-base [button&]:hover:bg-surface-gray-1"
          @click="pick('')"
        >
          <template #prefix
            ><span
              class="lucide-users size-4 text-ink-gray-6"
              aria-hidden="true"
          /></template>
          Anyone
          <template #suffix
            ><span
              v-if="!current"
              class="lucide-check size-4 text-ink-gray-7"
              aria-hidden="true"
          /></template>
        </ItemListRow>
        <div
          v-if="list.length && !typed"
          class="px-2 pb-1 pt-3 text-xs-semibold text-ink-gray-5"
        >
          Recent
        </div>
        <ItemListRow
          v-for="p in list"
          :key="p.email"
          as="button"
          type="button"
          size="lg"
          class="h-12 text-left [button&]:gap-3 [button&]:px-2 [button&]:text-base [button&]:hover:bg-surface-gray-1"
          @click="pick(p.email)"
        >
          <template #prefix
            ><Avatar size="md" :label="displayName(p)"
          /></template>
          <span class="block truncate text-base text-ink-gray-8">{{
            displayName(p)
          }}</span>
          <span v-if="p.name" class="block truncate text-sm text-ink-gray-5">{{
            p.email
          }}</span>
          <template #suffix
            ><span
              v-if="current === p.email"
              class="lucide-check size-4 text-ink-gray-7"
              aria-hidden="true"
          /></template>
        </ItemListRow>
        <ItemListRow
          v-if="showTyped"
          as="button"
          type="button"
          size="lg"
          class="h-11 text-left [button&]:gap-3 [button&]:px-2 [button&]:text-base [button&]:hover:bg-surface-gray-1"
          @click="pick(typed)"
        >
          <template #prefix
            ><span
              class="lucide-corner-down-left size-4 text-ink-gray-6"
              aria-hidden="true"
          /></template>
          <span class="block truncate"
            >Mail {{ op === 'from' ? 'from' : 'to' }} “{{ typed }}”</span
          >
        </ItemListRow>
      </div>
    </div>
  </BottomSheet>
</template>
