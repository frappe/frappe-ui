<script setup lang="ts">
import { computed, h, nextTick, ref, watch } from 'vue'
import dayjs from 'dayjs'
import {
  Avatar,
  Button,
  DateTimePicker,
  Dialog,
  Divider,
  Dropdown,
  ErrorMessage,
  ScrollArea,
  PageHeaderMobile,
  Skeleton,
  Tooltip,
  toast,
} from 'frappe-ui'
import PhoneOptionSheet from '../../shell/PhoneOptionSheet.vue'
import { usePhone } from '../../shell/phone'
import SuiteComposeForm from './SuiteComposeForm.vue'
import SuiteTip from './SuiteTip.vue'
import StarFilled from './StarFilled.vue'
import {
  displayName,
  formatBytes,
  formatFullDateTime,
  formatMessageTime,
  formatSnooze,
  isMe,
  isUnread,
  previewOf,
  recipientsSummary,
  snoozeChoices,
} from './format'
import {
  archive,
  byId,
  linesToHtml,
  markJunk,
  moveTo,
  FOLDERS,
  sendReply,
  setSeen,
  snooze,
  toggleFolder,
  toggleStar,
  trash,
  ui,
  unsnooze,
  type Outgoing,
} from './store'
import type { Attachment, Message } from './types'

// The reading pane: header actions, the subject, the messages, and a foot with
// Reply / Reply All / Forward.
const props = defineProps<{
  threadId: string
  state: 'ready' | 'loading' | 'error'
  hasPrev: boolean
  hasNext: boolean
}>()

const emit = defineEmits<{
  (event: 'back'): void
  (event: 'prev'): void
  (event: 'next'): void
}>()

const thread = computed(() => byId(props.threadId))
const messages = computed(
  () => thread.value?.messages.filter((m) => !m.draft) ?? [],
)
const last = computed(() => messages.value[messages.value.length - 1])

// ---- Which messages show open, folded or as a one-line card ------------------

const unseenIds = computed(() => new Set(ui.openUnseen))
// Ids whose open or closed state the reader flipped from the default.
const flipped = ref<string[]>([])
const foldOpen = ref(false)

watch(
  () => props.threadId,
  () => {
    flipped.value = []
    foldOpen.value = false
    replying.value = null
  },
)

const seenList = computed(() =>
  messages.value.filter((m) => !unseenIds.value.has(m.id)),
)
const foldedIds = computed(() => {
  if (foldOpen.value || seenList.value.length - 1 < 4) return new Set<string>()
  return new Set(seenList.value.slice(1, -1).map((m) => m.id))
})

type Item =
  | { kind: 'message'; message: Message }
  | { kind: 'fold'; count: number }
  | { kind: 'new'; count: number }

const items = computed<Item[]>(() => {
  const out: Item[] = []
  let foldShown = false
  let newShown = false
  for (const m of messages.value) {
    if (foldedIds.value.has(m.id)) {
      if (!foldShown) {
        out.push({ kind: 'fold', count: foldedIds.value.size })
        foldShown = true
      }
      continue
    }
    if (!newShown && unseenIds.value.has(m.id) && seenList.value.length) {
      out.push({ kind: 'new', count: unseenIds.value.size })
      newShown = true
    }
    out.push({ kind: 'message', message: m })
  }
  return out
})

// The newest message and any unseen one start open; the rest are one line.
const defaultOpen = (m: Message) =>
  m.id === last.value?.id || unseenIds.value.has(m.id)
const isOpen = (m: Message) => defaultOpen(m) !== flipped.value.includes(m.id)

const toggleMessage = (m: Message) =>
  (flipped.value = flipped.value.includes(m.id)
    ? flipped.value.filter((id) => id !== m.id)
    : [...flipped.value, m.id])

const boxed = computed(() => messages.value.length > 1)

const ICONS: Record<Attachment['type'], string> = {
  pdf: 'lucide-file-text',
  image: 'lucide-image',
  sheet: 'lucide-file-spreadsheet',
  doc: 'lucide-file-text',
  zip: 'lucide-file-archive',
}

const nameLine = (m: Message) => displayName(m.from)
const showEmail = (m: Message) => !!m.from.name && m.from.name !== m.from.email

// ---- Header actions ---------------------------------------------------------------

const unread = computed(() => (thread.value ? isUnread(thread.value) : false))

const moveOptions = computed(() => {
  const t = thread.value
  if (!t) return []
  const go = (fn: () => void) => () => {
    fn()
    emit('back')
  }
  return [
    {
      label: 'Inbox',
      icon: 'lucide-inbox',
      disabled: t.mailbox === 'inbox',
      onClick: go(() => moveTo([t.id], 'inbox')),
    },
    {
      label: 'Archive',
      icon: 'lucide-archive',
      disabled: t.mailbox === 'archive',
      onClick: go(() => archive([t.id])),
    },
    {
      label: 'Junk',
      icon: 'lucide-shield-alert',
      disabled: t.mailbox === 'junk',
      onClick: go(() => markJunk([t.id])),
    },
    {
      label: 'Trash',
      icon: 'lucide-trash-2',
      disabled: t.mailbox === 'trash',
      onClick: go(() => trash([t.id])),
    },
    {
      group: 'My folders',
      options: FOLDERS.map((f) => ({
        label: f,
        icon: 'lucide-folder',
        selected: t.folders.includes(f),
        onClick: () => toggleFolder([t.id], f),
      })),
    },
  ]
})

const messageMenu = computed(() => [
  {
    label: 'Reply All',
    icon: 'lucide-reply-all',
    onClick: () => openReply(true),
  },
  { label: 'Forward', icon: 'lucide-forward', onClick: forward },
  {
    label: unread.value ? 'Mark as read' : 'Mark as unread',
    icon: unread.value ? 'lucide-mail-open' : 'lucide-mail',
    onClick: finish(() => setSeen([props.threadId], unread.value)),
  },
])

const snoozeOptions = computed(() => {
  const t = thread.value
  if (!t) return []
  const choices = snoozeChoices().map((c) => ({
    label: c.label,
    onClick: () => {
      snooze([t.id], c.value)
      emit('back')
    },
    slots: {
      suffix: () => h('span', { class: 'text-xs text-ink-gray-5' }, c.display),
    },
  }))
  const extra = [
    {
      label: 'Pick a date and time…',
      icon: 'lucide-calendar-clock',
      onClick: () => (pickOpen.value = true),
    },
    ...(t.snoozedUntil
      ? [
          {
            label: 'Remove snooze',
            icon: 'lucide-bell-off',
            onClick: () => unsnooze([t.id]),
          },
        ]
      : []),
  ]
  return [
    { group: 'Snooze until', options: choices },
    { group: 'Custom', hideLabel: true, options: extra },
  ]
})

// On a phone the header carries Back, Archive, Trash and a menu; the menu's
// sheet holds the rest, and Move to and Snooze open sheets of their own.
const phone = usePhone()
const moreOpen = ref(false)
const moveOpen = ref(false)
const snoozeOpen = ref(false)
const moreOptions = computed(() => [
  {
    label: unread.value ? 'Mark as read' : 'Mark as unread',
    icon: unread.value ? 'lucide-mail-open' : 'lucide-mail',
    onClick: finish(() => setSeen([thread.value!.id], unread.value)),
  },
  {
    label: 'Move to…',
    icon: 'lucide-folder-input',
    onClick: () => (moveOpen.value = true),
  },
  {
    label: 'Snooze…',
    icon: 'lucide-alarm-clock',
    onClick: () => (snoozeOpen.value = true),
  },
  {
    label: 'Previous conversation',
    icon: 'lucide-chevron-up',
    disabled: !props.hasPrev,
    onClick: () => emit('prev'),
  },
  {
    label: 'Next conversation',
    icon: 'lucide-chevron-down',
    disabled: !props.hasNext,
    onClick: () => emit('next'),
  },
])

// Custom snooze time.
const pickOpen = ref(false)
const pickAt = ref(
  dayjs()
    .add(1, 'day')
    .hour(9)
    .minute(0)
    .second(0)
    .format('YYYY-MM-DD HH:mm:ss'),
)
const pickError = ref('')
function confirmPick(close: () => void) {
  const at = dayjs(pickAt.value)
  if (!pickAt.value || !at.isValid() || !at.isAfter(dayjs())) {
    pickError.value = 'Pick a time in the future.'
    return
  }
  pickError.value = ''
  snooze([props.threadId], at.toISOString())
  close()
  emit('back')
}

const finish = (fn: () => void) => () => {
  fn()
  emit('back')
}

// ---- Reply, reply all, forward ---------------------------------------------------------

const replying = ref<null | { to: string[]; cc: string[] }>(null)
const composer = ref<HTMLElement | null>(null)

function openReply(all: boolean) {
  const m = last.value
  if (!m) return
  const to = isMe(m.from) ? m.to.map((p) => p.email) : [m.from.email]
  const cc: string[] = []
  if (all) {
    for (const p of [...m.to, ...(m.cc ?? [])]) {
      if (isMe(p)) continue
      if (!to.includes(p.email) && !cc.includes(p.email))
        (m.cc?.some((c) => c.email === p.email) ? cc : to).push(p.email)
    }
  }
  replying.value = { to, cc }
  // No glide: a keyboard action jumps, and the editor takes focus in the same tick.
  nextTick(() => {
    const box = composer.value
    if (!box) return
    box.scrollIntoView({ block: 'nearest', behavior: 'auto' })
    box
      .querySelector<HTMLElement>('[contenteditable="true"]')
      ?.focus({ preventScroll: true })
  })
}

function forward() {
  const t = thread.value
  const m = last.value
  if (!t || !m) return
  const lines = [
    '',
    '---------- Forwarded message ----------',
    `From: ${displayName(m.from)} <${m.from.email}>`,
    `Date: ${formatFullDateTime(m.at)}`,
    `Subject: ${t.subject}`,
    '',
    ...m.body,
  ]
  ui.compose = {
    subject: `Fwd: ${t.subject.replace(/^fwd:\s*/i, '')}`,
    body: linesToHtml(lines),
  }
}

function onSend(out: Outgoing) {
  sendReply(props.threadId, out)
  replying.value = null
}

async function copySubject() {
  try {
    await navigator.clipboard.writeText(thread.value?.subject ?? '')
    toast('Subject copied')
  } catch {
    toast.error('Could not copy the subject')
  }
}

defineExpose({ openReply, forward })
</script>

<template>
  <section class="flex h-full min-h-0 min-w-0 flex-1 flex-col bg-surface-base">
    <!-- On a phone: Back, then Archive, Trash and a menu. -->
    <PageHeaderMobile v-if="phone">
      <template #prefix>
        <Button
          variant="ghost"
          icon="lucide-chevron-left"
          label="Back"
          @click="emit('back')"
        />
      </template>
      <template v-if="thread && state === 'ready'" #suffix>
        <div class="flex items-center">
          <Button
            variant="ghost"
            icon="lucide-archive"
            label="Archive"
            @click="finish(() => archive([thread!.id]))()"
          />
          <Button
            variant="ghost"
            icon="lucide-trash-2"
            label="Move to Trash"
            @click="finish(() => trash([thread!.id]))()"
          />
          <Button
            variant="ghost"
            icon="lucide-ellipsis"
            label="More actions"
            @click="moreOpen = true"
          />
        </div>
      </template>
    </PageHeaderMobile>

    <!-- Header: sticky, actions on the left, conversation stepper on the right. -->
    <header
      v-else
      class="flex h-12 shrink-0 items-center gap-1 border-b border-outline-gray-1 px-3.5"
    >
      <Button
        variant="ghost"
        icon="lucide-chevron-left"
        label="Back"
        tooltip="Back"
        @click="emit('back')"
      />
      <template v-if="thread && state === 'ready'">
        <SuiteTip
          :label="unread ? 'Mark as Read' : 'Mark as Unread'"
          :combo="unread ? 'Shift+U' : 'U'"
        >
          <Button
            variant="ghost"
            :icon="unread ? 'lucide-mail-open' : 'lucide-mail'"
            :label="unread ? 'Mark as read' : 'Mark as unread'"
            @click="finish(() => setSeen([thread!.id], unread))()"
          />
        </SuiteTip>
        <SuiteTip label="Archive" combo="E">
          <Button
            variant="ghost"
            icon="lucide-archive"
            label="Archive"
            @click="finish(() => archive([thread!.id]))()"
          />
        </SuiteTip>
        <Button
          variant="ghost"
          icon="lucide-trash-2"
          label="Move to Trash"
          tooltip="Move to Trash"
          @click="finish(() => trash([thread!.id]))()"
        />
        <div class="mx-1 h-4"><Divider orientation="vertical" /></div>
        <Dropdown :options="moveOptions" align="start">
          <Button
            variant="ghost"
            icon-left="lucide-folder-input"
            icon-right="lucide-chevron-down"
            label="Move to"
          />
        </Dropdown>
        <div class="mx-1 h-4"><Divider orientation="vertical" /></div>
        <Dropdown :options="snoozeOptions" align="start">
          <Button
            variant="ghost"
            icon="lucide-alarm-clock"
            label="Snooze"
            tooltip="Snooze"
          />
        </Dropdown>
      </template>
      <div class="ml-auto flex items-center gap-1">
        <SuiteTip label="Previous Conversation" combo="Up" :alt="['K']">
          <Button
            variant="ghost"
            icon="lucide-chevron-up"
            label="Previous conversation"
            :disabled="!hasPrev"
            @click="emit('prev')"
          />
        </SuiteTip>
        <SuiteTip label="Next Conversation" combo="Down" :alt="['J']">
          <Button
            variant="ghost"
            icon="lucide-chevron-down"
            label="Next conversation"
            :disabled="!hasNext"
            @click="emit('next')"
          />
        </SuiteTip>
      </div>
    </header>

    <PhoneOptionSheet
      v-model:open="moreOpen"
      title="Conversation"
      :options="moreOptions"
    />
    <PhoneOptionSheet
      v-model:open="moveOpen"
      title="Move to"
      :options="moveOptions"
    />
    <PhoneOptionSheet
      v-model:open="snoozeOpen"
      title="Snooze"
      :options="snoozeOptions"
    />

    <!-- Loading -->
    <!-- Loading: a ghost of the real conversation. Same frame, subject, message cards and foot,
         each bar in a line box with the real text size. -->
    <div
      v-if="state === 'loading'"
      class="pointer-events-none min-h-0 flex-1 overflow-hidden"
      role="status"
      aria-label="Loading conversation"
    >
      <div class="mx-auto w-full max-w-4xl pb-6">
        <h1
          class="flex items-start gap-2 px-4 pb-1 pt-4 text-xl-semibold sm:px-5 sm:pt-5"
        >
          <span class="min-w-0 flex-1">
            <Skeleton class="inline-block h-5 w-2/3 rounded-1 align-middle" />
          </span>
          <span class="size-7 shrink-0" aria-hidden="true" />
        </h1>

        <div class="mt-3" :class="boxed ? 'space-y-3 sm:px-5' : ''">
          <!-- An older message, folded to one line -->
          <article
            v-if="boxed"
            class="px-4 py-3 max-sm:border-t max-sm:border-outline-gray-1 sm:rounded-6 sm:border sm:border-outline-gray-2"
          >
            <div class="flex w-full min-w-0 items-center gap-3">
              <Skeleton class="size-6 shrink-0 rounded-full" />
              <span class="w-24 shrink-0 text-sm"
                ><Skeleton class="inline-block h-3 w-20 rounded-1 align-middle"
              /></span>
              <span class="min-w-0 flex-1 text-sm"
                ><Skeleton
                  class="inline-block h-3 w-3/4 rounded-1 align-middle"
              /></span>
              <span class="shrink-0 text-xs"
                ><Skeleton class="inline-block h-3 w-16 rounded-1 align-middle"
              /></span>
            </div>
          </article>

          <!-- The open message -->
          <article
            class="px-4 py-3"
            :class="
              boxed
                ? 'max-sm:border-t max-sm:border-outline-gray-1 sm:rounded-6 sm:border sm:border-outline-gray-2'
                : 'sm:px-0'
            "
          >
            <div class="flex items-start gap-3">
              <div class="flex min-w-0 flex-1 items-start gap-3">
                <Skeleton class="size-10 shrink-0 rounded-full" />
                <div class="min-w-0 flex-1">
                  <div class="text-[15px]">
                    <Skeleton
                      class="inline-block h-3.5 w-40 rounded-1 align-middle"
                    />
                  </div>
                  <div class="text-sm">
                    <Skeleton
                      class="inline-block h-3 w-24 rounded-1 align-middle"
                    />
                  </div>
                </div>
              </div>
              <span class="shrink-0 pt-0.5 text-xs"
                ><Skeleton class="inline-block h-3 w-16 rounded-1 align-middle"
              /></span>
              <div
                class="-my-1 hidden h-7 w-[5.5rem] shrink-0 sm:block"
                aria-hidden="true"
              />
            </div>

            <div class="mt-3 space-y-3">
              <div class="text-p-base">
                <Skeleton
                  class="inline-block h-3.5 w-1/3 rounded-1 align-middle"
                />
              </div>
              <div>
                <div class="text-p-base">
                  <Skeleton
                    class="inline-block h-3.5 w-full rounded-1 align-middle"
                  />
                </div>
                <div class="text-p-base">
                  <Skeleton
                    class="inline-block h-3.5 w-11/12 rounded-1 align-middle"
                  />
                </div>
                <div class="text-p-base">
                  <Skeleton
                    class="inline-block h-3.5 w-3/4 rounded-1 align-middle"
                  />
                </div>
              </div>
              <div>
                <div class="text-p-base">
                  <Skeleton
                    class="inline-block h-3.5 w-full rounded-1 align-middle"
                  />
                </div>
                <div class="text-p-base">
                  <Skeleton
                    class="inline-block h-3.5 w-2/3 rounded-1 align-middle"
                  />
                </div>
              </div>
            </div>
          </article>
        </div>

        <!-- Foot: Reply, Reply All, Forward -->
        <div class="flex flex-wrap items-center gap-2 px-4 pt-4 sm:px-5">
          <Skeleton class="h-7 w-20 rounded-4" />
          <Skeleton class="h-7 w-24 rounded-4" />
          <Skeleton class="h-7 w-24 rounded-4" />
        </div>
      </div>
    </div>

    <!-- A conversation that cannot open -->
    <div
      v-else-if="state === 'error' || !thread"
      class="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-6 text-center"
    >
      <p class="text-p-base-medium text-ink-gray-8">
        Couldn’t open this conversation
      </p>
      <p class="max-w-xs text-p-sm text-ink-gray-5">
        It may have been moved or deleted.
      </p>
      <Button label="Back" @click="emit('back')" />
    </div>

    <ScrollArea v-else class="min-h-0 flex-1">
      <div class="mx-auto w-full max-w-4xl pb-6">
        <h1
          class="group flex items-start gap-2 px-4 pb-1 pt-4 text-xl-semibold text-ink-gray-8 sm:px-5 sm:pt-5"
        >
          <span class="min-w-0 break-words">{{ thread.subject }}</span>
          <Button
            variant="ghost"
            icon="lucide-copy"
            label="Copy subject"
            tooltip="Copy subject"
            class="shrink-0 opacity-0 focus-visible:opacity-100 group-hover:opacity-100"
            @click="copySubject"
          />
        </h1>

        <div class="mt-3" :class="boxed ? 'space-y-3 sm:px-5' : ''">
          <template
            v-for="item in items"
            :key="item.kind === 'message' ? item.message.id : item.kind"
          >
            <!-- Folded middle of a long conversation -->
            <div
              v-if="item.kind === 'fold'"
              class="flex w-full items-center gap-3 px-4 sm:px-0"
            >
              <Divider class="flex-1" />
              <Button
                variant="ghost"
                size="sm"
                icon-left="lucide-chevrons-up-down"
                :label="`${item.count} more messages`"
                @click="foldOpen = true"
              />
              <Divider class="flex-1" />
            </div>

            <!-- New messages since you last looked -->
            <div
              v-else-if="item.kind === 'new'"
              class="flex items-center gap-3 px-4 text-xs text-ink-blue-6 sm:px-0"
            >
              <span class="h-px flex-1 bg-surface-blue-2" aria-hidden="true" />
              {{ item.count }} new
              {{ item.count === 1 ? 'message' : 'messages' }}
              <span class="h-px flex-1 bg-surface-blue-2" aria-hidden="true" />
            </div>

            <article
              v-else
              class="px-4 py-3 sm:px-4"
              :class="
                boxed
                  ? 'max-sm:border-t max-sm:border-outline-gray-1 sm:rounded-6 sm:border sm:border-outline-gray-2'
                  : 'sm:px-0'
              "
            >
              <!-- One line while it is closed -->
              <button
                v-if="!isOpen(item.message)"
                type="button"
                class="flex w-full min-w-0 items-center gap-3 text-left"
                @click="toggleMessage(item.message)"
              >
                <Avatar size="md" :label="nameLine(item.message)" />
                <span
                  class="max-w-[40%] shrink-0 truncate text-sm-semibold text-ink-gray-8"
                  >{{ nameLine(item.message) }}</span
                >
                <span class="min-w-0 flex-1 truncate text-sm text-ink-gray-5">{{
                  previewOf(item.message)
                }}</span>
                <span class="shrink-0 text-xs text-ink-gray-5">{{
                  formatMessageTime(item.message.at)
                }}</span>
              </button>

              <template v-else>
                <div class="flex items-start gap-3">
                  <button
                    type="button"
                    class="flex min-w-0 flex-1 items-start gap-3 text-left"
                    :aria-label="boxed ? 'Collapse message' : undefined"
                    @click="boxed && toggleMessage(item.message)"
                  >
                    <Avatar size="2xl" :label="nameLine(item.message)" />
                    <span class="min-w-0 flex-1">
                      <span class="flex min-w-0 items-baseline gap-1.5">
                        <span
                          class="truncate text-[15px] font-semibold text-ink-gray-9"
                          >{{ nameLine(item.message) }}</span
                        >
                        <span
                          v-if="showEmail(item.message)"
                          class="hidden min-w-0 truncate text-sm text-ink-gray-5 sm:inline"
                          >&lt;{{ item.message.from.email }}&gt;</span
                        >
                      </span>
                      <span class="block truncate text-sm text-ink-gray-5">{{
                        recipientsSummary(item.message)
                      }}</span>
                    </span>
                  </button>
                  <Tooltip :text="formatFullDateTime(item.message.at)">
                    <span class="shrink-0 pt-0.5 text-xs text-ink-gray-5">{{
                      formatMessageTime(item.message.at)
                    }}</span>
                  </Tooltip>
                  <div
                    class="-my-1 hidden shrink-0 items-center gap-0.5 sm:flex"
                  >
                    <SuiteTip label="Reply" combo="R">
                      <Button
                        variant="ghost"
                        icon="lucide-reply"
                        label="Reply"
                        @click="openReply(false)"
                      />
                    </SuiteTip>
                    <Button
                      variant="ghost"
                      :label="thread.starred ? 'Unstar' : 'Star'"
                      :tooltip="thread.starred ? 'Unstar' : 'Star'"
                      @click="toggleStar(thread.id)"
                    >
                      <template #icon>
                        <StarFilled v-if="thread.starred" class="size-4" />
                        <span
                          v-else
                          class="lucide-star size-4"
                          aria-hidden="true"
                        />
                      </template>
                    </Button>
                    <Dropdown :options="messageMenu" align="end">
                      <Button
                        variant="ghost"
                        icon="lucide-ellipsis"
                        label="More"
                        tooltip="More"
                      />
                    </Dropdown>
                  </div>
                </div>

                <div class="mt-3 space-y-3">
                  <p
                    v-for="(line, i) in item.message.body"
                    :key="i"
                    class="whitespace-pre-line break-words text-p-base text-ink-gray-8"
                  >
                    {{ line }}
                  </p>
                </div>

                <div
                  v-if="item.message.attachments?.length"
                  class="mt-4 flex flex-wrap gap-2"
                >
                  <div
                    v-for="file in item.message.attachments"
                    :key="file.name"
                    class="flex w-64 max-w-full items-center gap-3 rounded-6 border border-outline-gray-2 p-2"
                  >
                    <span
                      class="flex size-9 shrink-0 items-center justify-center rounded-4 bg-surface-gray-2 text-ink-gray-6"
                    >
                      <span
                        :class="ICONS[file.type]"
                        class="size-4"
                        aria-hidden="true"
                      />
                    </span>
                    <span class="min-w-0 flex-1">
                      <span class="block truncate text-sm text-ink-gray-8">{{
                        file.name
                      }}</span>
                      <span class="block text-xs text-ink-gray-5">{{
                        formatBytes(file.size)
                      }}</span>
                    </span>
                  </div>
                </div>
              </template>
            </article>
          </template>
        </div>

        <!-- Foot -->
        <div class="px-4 pt-4 sm:px-5">
          <div
            v-if="replying"
            ref="composer"
            class="overflow-hidden rounded-6 border border-outline-gray-2"
          >
            <SuiteComposeForm
              :to="replying.to"
              :cc="replying.cc"
              :show-subject="false"
              footer
              placeholder="Write your reply…"
              @send="onSend"
              @discard="replying = null"
            />
          </div>
          <div v-else class="flex flex-wrap items-center gap-2">
            <SuiteTip label="Reply" combo="R">
              <Button
                variant="outline"
                icon-left="lucide-reply"
                label="Reply"
                @click="openReply(false)"
              />
            </SuiteTip>
            <SuiteTip label="Reply All" combo="Shift+R">
              <Button
                variant="outline"
                icon-left="lucide-reply-all"
                label="Reply All"
                @click="openReply(true)"
              />
            </SuiteTip>
            <SuiteTip label="Forward" combo="F">
              <Button
                variant="outline"
                icon-left="lucide-forward"
                label="Forward"
                @click="forward"
              />
            </SuiteTip>
          </div>
        </div>
      </div>
    </ScrollArea>

    <Dialog v-model:open="pickOpen" title="Snooze until" size="sm">
      <div class="space-y-3">
        <DateTimePicker v-model="pickAt" label="Date and time" />
        <ErrorMessage v-if="pickError" :message="pickError" />
      </div>
      <template #actions="{ close }">
        <div class="flex w-full justify-end gap-2">
          <Button variant="ghost" label="Cancel" @click="close" />
          <Button
            variant="solid"
            theme="gray"
            label="Snooze"
            @click="confirmPick(close)"
          />
        </div>
      </template>
    </Dialog>
  </section>
</template>
