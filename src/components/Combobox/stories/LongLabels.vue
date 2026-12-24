<script setup lang="ts">
import { ref } from 'vue'
import { Button, Combobox } from 'frappe-ui'

const field = ref<string | null>(null)

const fields = [
  { label: 'Name', value: 'name' },
  { label: 'Created By', value: 'owner' },
  {
    label: 'Onboarding call notes from the customer success team (old)',
    value: 'onboarding_notes_old',
  },
  { label: 'Assigned To', value: '_assign' },
]
</script>

<template>
  <div class="flex flex-wrap justify-center gap-3">
    <Combobox v-model="field" :options="fields">
      <template #trigger>
        <Button label="Grows to fit" iconLeft="lucide-list-filter" />
      </template>
    </Combobox>
    <Combobox v-model="field" :options="fields" align="end">
      <template #trigger>
        <Button
          class="menu-max-w-72"
          label="Capped at 18rem"
          iconLeft="lucide-list-filter"
        />
      </template>
    </Combobox>
  </div>
</template>
