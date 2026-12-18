<script setup lang="ts">
import SuiteMailbox from '../suite/SuiteMailbox.vue'
import type { ViewKey } from '../suite/types'

// The mail page: Suite's layout, recreated from the Mail app in Frappe Suite.
defineProps<{ suite: ViewKey; threadId?: string }>()
</script>

<template>
  <SuiteMailbox :view="suite" :thread-id="threadId" />
</template>
