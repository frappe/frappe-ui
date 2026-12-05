<script setup>
import { computed, ref } from 'vue'
import { Button, ButtonGroup } from 'frappe-ui'

const orders = [
  { id: 'SO-0041', customer: 'Northwind Traders' },
  { id: 'SO-0042', customer: 'Acme Corporation' },
  { id: 'SO-0043', customer: 'Globex Ltd' },
  { id: 'SO-0044', customer: 'Initech' },
]
const index = ref(1)
const order = computed(() => orders[index.value])
</script>

<template>
  <div
    class="flex w-full max-w-[640px] items-center gap-3 rounded-6 border border-outline-gray-1 bg-surface-base px-4 py-3"
  >
    <span class="lucide-receipt size-4 text-ink-gray-5" aria-hidden="true" />
    <div class="min-w-0 truncate text-base text-ink-gray-8">
      <span class="font-medium">{{ order.id }}</span>
      <span class="text-ink-gray-5"> · {{ order.customer }}</span>
    </div>
    <div class="ms-auto flex shrink-0 items-center gap-3">
      <span class="text-sm text-ink-gray-5"
        >{{ index + 1 }} of {{ orders.length }}</span
      >
      <ButtonGroup aria-label="Sales orders">
        <Button
          variant="outline"
          icon="lucide-chevron-left rtl:rotate-180"
          aria-label="Previous order"
          :disabled="index === 0"
          @click="index--"
        />
        <Button
          variant="outline"
          icon="lucide-chevron-right rtl:rotate-180"
          aria-label="Next order"
          :disabled="index === orders.length - 1"
          @click="index++"
        />
      </ButtonGroup>
    </div>
  </div>
</template>
