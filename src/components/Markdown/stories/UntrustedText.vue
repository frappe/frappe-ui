<script setup lang="ts">
import { Markdown } from 'frappe-ui'

// Text from a server or a user can carry HTML. Scripts and event handlers are
// removed before it renders; the image stays, without its `onerror`.
const description = `Call notes from **Monday**
Customer asked for a revised quote.
<script>alert('not run')<\/script><img src="/frappe-logo.svg" onerror="alert('not run')" width="24" alt="Logo">`
</script>

<template>
  <Markdown class="max-w-lg" :text="description" />
</template>
