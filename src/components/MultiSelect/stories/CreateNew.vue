<script setup lang="ts">
import { computed, ref } from 'vue'
import { Badge, MultiSelect } from 'frappe-ui'

const selected = ref<string[]>(['bug'])
const tags = ref<string[]>(['bug', 'feature', 'enhancement', 'docs'])

const options = computed(() => [
  ...tags.value.map((tag) => ({ label: tag, value: tag })),
  {
    type: 'custom' as const,
    key: 'create',
    label: 'Create tag',
    slot: 'create',
    icon: 'lucide-plus',
    keepOpen: true,
    condition: ({ query }: { query: string }) => {
      const q = query.trim().toLowerCase()
      return Boolean(q) && !tags.value.some((tag) => tag.toLowerCase() === q)
    },
    onClick: ({ query }: { query: string }) => {
      const tag = query.trim()
      tags.value = [...tags.value, tag]
      selected.value = [...selected.value, tag]
    },
  },
])

function removeTag(value: string | number) {
  selected.value = selected.value.filter((v) => v !== value)
}
</script>

<template>
  <MultiSelect v-model="selected" :options="options">
    <template #trigger="{ open, selectedOptions, setOpen }">
      <button
        type="button"
        :data-state="open ? 'open' : 'closed'"
        class="flex w-96 min-h-8 cursor-pointer items-center gap-1.5 rounded-4 border border-[--surface-gray-2] px-1.5 py-1 text-left transition-colors hover:border-outline-elevation-2 data-[state=open]:focus-ring"
        @click="setOpen(!open)"
      >
        <div class="flex min-w-0 flex-1 flex-wrap items-center gap-1">
          <Badge
            v-for="option in selectedOptions"
            :key="option.value"
            theme="gray"
            size="md"
          >
            {{ option.label }}
            <template #suffix>
              <span
                role="button"
                tabindex="-1"
                class="-mr-0.5 inline-flex cursor-pointer items-center justify-center rounded-1 p-0.5 opacity-70 hover:opacity-100"
                @click.stop="removeTag(option.value)"
                @pointerdown.stop
              >
                <span class="lucide-x size-3" />
              </span>
            </template>
          </Badge>

          <span
            v-if="!selectedOptions.length"
            class="px-1 text-base text-ink-gray-4"
          >
            Add or create tags…
          </span>
        </div>

        <span
          :class="[
            'lucide-chevron-down size-4 shrink-0 text-ink-gray-4 transition-transform',
            open && 'rotate-180',
          ]"
        />
      </button>
    </template>

    <template #item-create="{ query }">
      <span class="truncate">
        Create <span class="font-medium text-ink-gray-8">{{ query }}</span>
      </span>
    </template>
  </MultiSelect>
</template>
