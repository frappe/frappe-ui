<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { useRecipeState } from '../../shell/recipeState'
import {
  Avatar,
  Button,
  TabButtons,
  toast,
  Tooltip,
  useKeyboardShortcut,
} from 'frappe-ui'
import { addComment, imageOf, me, primaryOf, sendEmail, ui } from '../lib/deals'
import DealComposerBody from './DealComposerBody.vue'

// The composer, ported from Helpdesk's CommunicationArea. At rest a pill with
// your avatar, a label and a Pop out button sits in the flow under the history,
// next to a pill that switches to the other channel. Either one opens the
// window, docked under the history with an Email / Comment switch, a pop-out and
// a close button. Pop out raises it to the bottom-right corner. Esc collapses it
// and keeps the draft; Cmd/Ctrl+Enter sends.
//
// Helpdesk's window is `FloatingWindow` from `frappe-ui/experimental`. This
// lighter window keeps to the two states the composer needs: docked is a
// bordered box in the flow; floating is a fixed 32rem box at the bottom-right,
// with the one shadow and no border. No drag, resize or minimize.
const props = defineProps({ deal: { type: Object, required: true } })

// On a phone the pills run full width and the window opens as a full-screen
// sheet: Close, the channel's name and Send in a top bar, then the fields and
// the editor, with the toolbar at the bottom. No pop-out there.
const narrow = useMediaQuery('(max-width: 639px)')
const channels = {
  email: { label: 'Email', title: 'Email' },
  comment: { label: 'Comment', title: 'Comment' },
}
const channelOptions = Object.entries(channels).map(([value, c]) => ({
  label: c.label,
  value,
}))

const windowOpen = ref(false)
const windowMode = ref('docked')
const channel = ref('email')
const drafts = ref({ email: '', comment: '' })
const bodies = ref({ email: null, comment: null })

const otherOf = (name) => (name === 'email' ? 'comment' : 'email')
// The channel last open, unless only the other one holds a draft.
const last = ref('email')
const hasDraft = (name) => /\S/.test(drafts.value[name].replace(/<[^>]*>/g, ''))
const nextChannel = computed(() => {
  const other = otherOf(last.value)
  return !hasDraft(last.value) && hasDraft(other) ? other : last.value
})
const otherChannel = computed(() => otherOf(nextChannel.value))

const minimizedLabel = computed(() => {
  const draft = drafts.value[nextChannel.value].replace(/<[^>]*>/g, ' ').trim()
  return (
    draft ||
    (nextChannel.value === 'email' ? 'Send an email' : 'Write a comment')
  )
})

async function open(name = nextChannel.value) {
  channel.value = name
  last.value = name
  windowOpen.value = true
  await nextTick()
  bodies.value[name]?.focus()
}
function popOut() {
  if (!windowOpen.value) open()
  windowMode.value = 'floating'
}
function collapseToPill() {
  windowOpen.value = false
  windowMode.value = 'docked'
}
watch(channel, async (name) => {
  last.value = name
  await nextTick()
  if (windowOpen.value) bodies.value[name]?.focus()
})

function send(kind, html, subject) {
  if (kind === 'email') {
    sendEmail(props.deal, html, subject)
    toast.success(
      `Email sent to ${primaryOf(props.deal)?.name ?? 'the contact'}`,
    )
  } else {
    addComment(props.deal, html)
  }
  collapseToPill()
}

// "Reply" in a message's menu, or "Email" on a contact, lands here.
watch(
  () => ui.focus,
  () => open('email'),
)
useKeyboardShortcut({
  combo: 'E',
  description: 'Email',
  group: 'Deal',
  handler: () => open('email'),
})
useKeyboardShortcut({
  combo: 'C',
  description: 'Comment',
  group: 'Deal',
  handler: () => open('comment'),
})

// The composer's own state, so the open window can be seen without a click.
const composer = useRecipeState('Composer', ['Closed', 'Composer open'])
watch(
  composer,
  (s) => {
    if (s === 'Closed') collapseToPill()
    else open('email')
  },
  { immediate: true },
)
const sheetSend = () => bodies.value[channel.value]?.send()

// The deal page's tab bar opens the composer in a given mode.
defineExpose({ open })
</script>

<template>
  <!-- A solid band across the whole main area, so nothing of the history shows
       around or between the pills; a 24px fade at its top edge dissolves the
       history into it, and ignores the pointer so the history under it stays
       clickable. The pills and the docked window sit in the same 720px column
       as the history. The band empties when the window pops out. -->
  <div
    class="relative shrink-0 bg-surface-base max-sm:pb-[env(safe-area-inset-bottom)]"
  >
    <div
      v-show="!(windowOpen && windowMode === 'floating')"
      class="pointer-events-none absolute inset-x-0 -top-6 h-6 bg-gradient-to-t from-surface-base to-transparent"
      aria-hidden="true"
    />
    <div class="mx-auto w-full max-w-[720px] px-3 sm:px-5">
      <!-- The minimized pill, the default state; it opens the window. -->
      <div
        v-show="!windowOpen"
        class="pointer-events-auto flex items-center gap-2 py-3"
      >
        <div
          role="button"
          tabindex="0"
          class="flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-6 bg-surface-elevation-2 py-1 pl-2 pr-1 text-base text-ink-gray-5 shadow-md hover:bg-surface-elevation-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-outline-gray-3 max-sm:min-h-12"
          @click="open()"
          @keydown.enter.prevent="open()"
          @keydown.space.prevent="open()"
        >
          <Avatar :image="imageOf(me)" :label="me" size="md" />
          <span class="min-w-0 flex-1 truncate py-1 text-left">{{
            minimizedLabel
          }}</span>
          <Button
            variant="ghost"
            class="max-sm:hidden"
            icon="lucide-maximize-2"
            label="Pop out"
            tooltip="Pop out"
            @click.stop="popOut()"
          />
        </div>
        <div
          class="flex shrink-0 rounded-6 bg-surface-elevation-2 p-1 shadow-md"
        >
          <Tooltip :text="channels[otherChannel].label">
            <Button
              variant="ghost"
              :size="narrow ? 'lg' : 'md'"
              :icon="
                otherChannel === 'comment'
                  ? 'lucide-message-circle'
                  : 'lucide-mail'
              "
              :aria-label="channels[otherChannel].label"
              @click="open(otherChannel)"
            />
          </Tooltip>
        </div>
      </div>

      <div
        v-show="windowOpen"
        class="pointer-events-auto"
        :class="
          narrow
            ? 'fixed inset-0 z-20 flex flex-col bg-surface-base pb-[env(safe-area-inset-bottom)]'
            : windowMode === 'docked'
              ? 'pb-3'
              : 'fixed bottom-4 end-4 z-20 isolate'
        "
      >
        <div
          role="dialog"
          :aria-label="narrow ? channels[channel].title : 'Compose'"
          class="flex flex-col bg-surface-base"
          :class="
            narrow
              ? 'min-h-0 flex-1'
              : windowMode === 'docked'
                ? 'rounded-6 border border-outline-gray-2'
                : 'w-[32rem] max-w-[calc(100vw-2rem)] rounded-6 shadow-xl'
          "
          @keydown.esc.capture.stop="collapseToPill"
        >
          <!-- Phone: the sheet's top bar. -->
          <div
            v-if="narrow"
            class="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-outline-gray-1 px-2"
          >
            <Button
              variant="ghost"
              size="lg"
              label="Close"
              @click="collapseToPill"
            />
            <span class="truncate text-base-semibold text-ink-gray-9">{{
              channels[channel].title
            }}</span>
            <Button
              variant="solid"
              size="lg"
              label="Send"
              :disabled="!hasDraft(channel)"
              @click="sheetSend"
            />
          </div>
          <div
            v-else
            class="flex w-full items-center justify-between gap-2 px-2.5 py-2"
          >
            <TabButtons v-model="channel" :options="channelOptions" />
            <div class="mr-px flex shrink-0 items-center">
              <Button
                variant="ghost"
                class="max-sm:hidden"
                :icon="
                  windowMode === 'floating'
                    ? 'lucide-minimize-2'
                    : 'lucide-maximize-2'
                "
                :label="windowMode === 'floating' ? 'Dock' : 'Pop out'"
                :tooltip="windowMode === 'floating' ? 'Dock' : 'Pop out'"
                @click="
                  windowMode = windowMode === 'floating' ? 'docked' : 'floating'
                "
              />
              <Button
                variant="ghost"
                icon="lucide-x"
                label="Close"
                tooltip="Close"
                @click="collapseToPill"
              />
            </div>
          </div>
          <div
            class="grid min-h-0 grid-cols-[minmax(0,1fr)] pt-2 max-sm:flex-1"
          >
            <div
              v-for="name in ['email', 'comment']"
              :key="name"
              class="col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col"
              :class="channel !== name && 'invisible'"
            >
              <DealComposerBody
                :ref="(el) => (bodies[name] = el)"
                v-model="drafts[name]"
                :deal="deal"
                :kind="name"
                @submit="(html, subject) => send(name, html, subject)"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
