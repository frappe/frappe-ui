<script setup lang="ts">
import { ref } from 'vue'
import { Markdown } from 'frappe-ui'

const answer = `You have **3 deals** in Negotiation:

| Deal | Organization | Value |
| --- | --- | --- |
| [Website revamp](/deals/website-revamp) | Acme | $12,000 |
| [Support plan](/deals/support-plan) | Globex | $4,500 |
| [Pilot rollout](/deals/pilot-rollout) | Initech | $8,000 |

Next steps:
- Send the revised quote to Acme
- Book a call with Globex`

const opened = ref('')

// A plain click on a link inside the answer opens it in the app instead.
function openLink(event: MouseEvent) {
  const link = (event.target as HTMLElement).closest('a')
  if (!link) return
  event.preventDefault()
  opened.value = link.getAttribute('href') ?? ''
}
</script>

<template>
  <div class="flex max-w-lg flex-col gap-3">
    <Markdown :text="answer" @click="openLink" />
    <p v-if="opened" class="text-sm text-ink-gray-6">Opened {{ opened }}</p>
  </div>
</template>
