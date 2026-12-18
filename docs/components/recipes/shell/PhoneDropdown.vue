<script setup>
import { ref } from 'vue'
import { Dropdown } from 'frappe-ui'
import PhoneOptionSheet from './PhoneOptionSheet.vue'
import { usePhone } from './phone'

// A Dropdown that becomes a bottom sheet on a phone. It takes the same `options` and the same
// trigger in the default slot, so a desktop menu needs only its tag swapped. Other Dropdown
// props (align, side) pass through on desktop.
defineOptions({ inheritAttrs: false })
defineProps({
  options: { type: Array, required: true },
  // The sheet's heading.
  title: { type: String, default: '' },
})

const phone = usePhone()
const open = ref(false)
</script>

<template>
  <!-- The trigger keeps its own box; the wrapper only listens for its tap. The sheet is teleported,
       so a tap inside it never reaches the wrapper. -->
  <span v-if="phone" class="contents" @click="open = true">
    <slot />
    <PhoneOptionSheet v-model:open="open" :title="title" :options="options" />
  </span>
  <Dropdown v-else v-bind="$attrs" :options="options">
    <slot />
  </Dropdown>
</template>
