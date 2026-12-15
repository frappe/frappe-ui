<script setup lang="ts">
import { ref, watch } from 'vue'
import {
  BottomSheet,
  Button,
  Dialog,
  KeyboardShortcut,
  Tooltip,
} from 'frappe-ui'
import { usePhone } from '../../shell/phone'
import SuiteComposeForm from './SuiteComposeForm.vue'
import {
  linesToHtml,
  byId,
  saveDraft,
  sendNew,
  ui,
  type Outgoing,
} from './store'

// New message, a forward, or an opened draft. Closing with content in it saves
// a draft, so nothing typed is lost.
const form = ref<InstanceType<typeof SuiteComposeForm> | null>(null)
let sent = false
const phone = usePhone()

function fromDraft() {
  const id = ui.compose?.draftId
  const draft = id ? byId(id) : null
  if (!draft) return null
  const m = draft.messages[0]
  return {
    to: m.to.map((p) => p.email),
    cc: (m.cc ?? []).map((p) => p.email),
    subject: draft.subject === '(no subject)' ? '' : draft.subject,
    body: linesToHtml(m.body),
  }
}

const initial = () => {
  const { to, cc, subject, body } = fromDraft() ?? ui.compose ?? {}
  return { to, cc, subject, body }
}

// The form stays mounted through the dialog's exit, so it doesn't empty out while
// it fades. It is built from a snapshot taken when the dialog opens.
const shown = ref(false)
const session = ref(0)
const snap = ref<ReturnType<typeof initial>>({} as ReturnType<typeof initial>)
watch(
  () => ui.compose,
  (value) => {
    if (!value) return
    snap.value = initial()
    session.value++
    shown.value = true
  },
  { flush: 'sync', immediate: true },
)

function afterLeave() {
  sent = false
  if (!ui.compose) shown.value = false
}

function onSend(out: Outgoing) {
  sent = true
  sendNew(out, ui.compose?.draftId)
  ui.compose = null
}

function close() {
  if (!ui.compose) return
  const open = form.value
  if (!sent && open && !open.isEmpty())
    saveDraft(open.snapshot(), ui.compose.draftId)
  ui.compose = null
}

function discard() {
  sent = true
  ui.compose = null
}

function onOpen(value: boolean) {
  if (!value) close()
}
</script>

<template>
  <!-- On a phone the message is a sheet: swipe it down and it saves as a draft,
       like closing the dialog. The form keeps its own drags (the editor). -->
  <BottomSheet
    v-if="phone"
    :open="!!ui.compose"
    title="New message"
    @update:open="onOpen"
    @after-leave="afterLeave"
  >
    <div data-no-sheet-drag class="flex min-h-0 flex-1 flex-col">
      <div class="min-h-0 flex-1 overflow-y-auto">
        <SuiteComposeForm
          v-if="shown"
          :key="session"
          ref="form"
          v-bind="snap"
          @send="onSend"
        />
      </div>
      <div
        class="flex shrink-0 items-center gap-2 border-t border-outline-gray-1 px-4 py-3"
      >
        <Button
          variant="ghost"
          icon="lucide-trash-2"
          label="Discard"
          @click="discard"
        />
        <div class="ml-auto" />
        <Button
          variant="solid"
          theme="gray"
          label="Send"
          icon-left="lucide-send"
          @click="form?.send()"
        />
      </div>
    </div>
  </BottomSheet>
  <Dialog
    v-else
    :open="!!ui.compose"
    title="New message"
    size="3xl"
    @update:open="onOpen"
    @after-leave="afterLeave"
  >
    <SuiteComposeForm
      v-if="shown"
      :key="session"
      ref="form"
      class="-mx-6"
      v-bind="snap"
      @send="onSend"
    />
    <template #actions>
      <div class="flex w-full items-center gap-2">
        <Button
          variant="ghost"
          icon="lucide-trash-2"
          label="Discard"
          tooltip="Discard"
          @click="discard"
        />
        <div class="ml-auto" />
        <Tooltip>
          <template #content>
            <span class="flex items-center gap-1.5"
              >Send <KeyboardShortcut combo="Mod+Enter"
            /></span>
          </template>
          <Button
            variant="solid"
            theme="gray"
            label="Send"
            icon-left="lucide-send"
            @click="form?.send()"
          />
        </Tooltip>
      </div>
    </template>
  </Dialog>
</template>
