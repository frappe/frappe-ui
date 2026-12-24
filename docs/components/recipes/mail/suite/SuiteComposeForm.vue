<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  Badge,
  Button,
  ErrorMessage,
  KeyboardShortcut,
  TextInput,
  Tooltip,
} from 'frappe-ui'
import {
  CommentKit,
  Editor,
  EditorContent,
  EditorFixedMenu,
  commentToolbar,
} from 'frappe-ui/editor'
import { ME } from './format'
import { EMAIL, htmlToLines, personOf, type Outgoing } from './store'

// The fields every compose surface shares: From, To, Cc and Bcc, Subject and
// the editor. The dialog and the inline reply both use it; each brings its own
// buttons, or shows the built-in footer.
const props = withDefaults(
  defineProps<{
    to?: string[]
    cc?: string[]
    subject?: string
    body?: string // HTML
    showSubject?: boolean
    footer?: boolean
    placeholder?: string
  }>(),
  {
    to: () => [],
    cc: () => [],
    subject: '',
    body: '',
    showSubject: true,
    footer: false,
    placeholder: 'Write your message…',
  },
)

// The dialog's own title sits 24px in; inside the dialog everything lines up with it. The inline reply keeps 20px.
const pad = computed(() => (props.footer ? 'px-5' : 'px-6'))

const emit = defineEmits<{
  (event: 'send', out: Outgoing): void
  (event: 'discard'): void
}>()

const recipients = ref({
  to: [...props.to],
  cc: [...props.cc],
  bcc: [] as string[],
})
const typing = ref({ to: '', cc: '', bcc: '' })
const showCc = ref(props.cc.length > 0)
const subject = ref(props.subject)
const html = ref(props.body)
const triedToSend = ref(false)

type Field = 'to' | 'cc' | 'bcc'

function commit(field: Field) {
  const parts = typing.value[field].split(/[,;\s]+/).filter(Boolean)
  for (const part of parts)
    if (!recipients.value[field].includes(part))
      recipients.value[field].push(part)
  typing.value[field] = ''
}

function onKey(event: KeyboardEvent, field: Field) {
  if (
    ['Enter', ',', ';', ' '].includes(event.key) &&
    typing.value[field].trim()
  ) {
    event.preventDefault()
    commit(field)
  } else if (
    event.key === 'Backspace' &&
    !typing.value[field] &&
    recipients.value[field].length
  ) {
    recipients.value[field].pop()
  }
}

const remove = (field: Field, email: string) =>
  (recipients.value[field] = recipients.value[field].filter((e) => e !== email))

const rows = computed(() => {
  const list: { key: Field; label: string }[] = [{ key: 'to', label: 'To' }]
  if (showCc.value)
    list.push({ key: 'cc', label: 'Cc' }, { key: 'bcc', label: 'Bcc' })
  return list
})

const problem = computed(() => {
  const all = [
    ...recipients.value.to,
    ...recipients.value.cc,
    ...recipients.value.bcc,
  ]
  if (all.some((e) => !EMAIL.test(e)))
    return 'Fix the highlighted address before sending.'
  if (!recipients.value.to.length) return 'Add at least one recipient.'
  return ''
})

// What the compose holds right now, so a closed dialog can save a draft.
function snapshot(): Outgoing {
  for (const f of ['to', 'cc', 'bcc'] as Field[]) commit(f)
  const toPeople = (list: string[]) => list.map(personOf)
  return {
    to: toPeople(recipients.value.to),
    cc: recipients.value.cc.length ? toPeople(recipients.value.cc) : undefined,
    bcc: recipients.value.bcc.length
      ? toPeople(recipients.value.bcc)
      : undefined,
    subject: subject.value,
    body: htmlToLines(html.value),
  }
}

const isEmpty = () =>
  !recipients.value.to.length &&
  !recipients.value.cc.length &&
  !typing.value.to &&
  !subject.value.trim() &&
  !htmlToLines(html.value).length

function send() {
  triedToSend.value = true
  for (const f of ['to', 'cc', 'bcc'] as Field[]) commit(f)
  if (problem.value) return
  if (!htmlToLines(html.value).length && !subject.value.trim()) {
    // Nothing to send: an empty message is almost always a slip.
    triedToSend.value = true
    return
  }
  emit('send', snapshot())
}

defineExpose({ send, snapshot, isEmpty })

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
    event.preventDefault()
    send()
  }
}
</script>

<template>
  <div class="flex min-h-0 flex-col" @keydown="onKeydown">
    <div
      class="flex items-center gap-2 border-b border-outline-gray-1 py-2"
      :class="pad"
    >
      <span class="w-12 shrink-0 text-sm text-ink-gray-5">From</span>
      <span class="min-w-0 truncate text-sm text-ink-gray-8"
        >{{ ME.name }} &lt;{{ ME.email }}&gt;</span
      >
    </div>

    <div
      v-for="row in rows"
      :key="row.key"
      class="flex items-start gap-2 border-b border-outline-gray-1 py-1.5"
      :class="pad"
    >
      <label
        :for="`compose-${row.key}`"
        class="w-12 shrink-0 pt-1.5 text-sm text-ink-gray-5"
        >{{ row.label }}</label
      >
      <div class="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
        <Badge
          v-for="email in recipients[row.key]"
          :key="email"
          size="lg"
          variant="subtle"
          :theme="EMAIL.test(email) ? 'gray' : 'red'"
          :label="email"
        >
          <template #suffix>
            <Button
              variant="ghost"
              size="xs"
              icon="lucide-x"
              :label="`Remove ${email}`"
              @click="remove(row.key, email)"
            />
          </template>
        </Badge>
        <input
          :id="`compose-${row.key}`"
          v-model="typing[row.key]"
          type="text"
          autocomplete="off"
          class="h-7 min-w-32 flex-1 border-0 bg-transparent p-0 text-base text-ink-gray-8 placeholder:text-ink-gray-4 focus:shadow-none focus:outline-none focus:ring-0"
          :placeholder="recipients[row.key].length ? '' : 'name@example.com'"
          @keydown="onKey($event, row.key)"
          @blur="commit(row.key)"
        />
      </div>
      <Button
        v-if="row.key === 'to' && !showCc"
        variant="ghost"
        icon-right="lucide-chevron-down"
        label="Cc and Bcc"
        class="shrink-0"
        @click="showCc = true"
      />
    </div>

    <div
      v-if="showSubject"
      class="flex items-center gap-2 border-b border-outline-gray-1 py-1.5"
      :class="pad"
    >
      <label for="compose-subject" class="w-12 shrink-0 text-sm text-ink-gray-5"
        >Subject</label
      >
      <TextInput
        id="compose-subject"
        v-model="subject"
        variant="ghost"
        class="min-w-0 flex-1 [&_input]:rounded-none [&_input]:px-0 [&_input]:shadow-none [&_input]:outline-none [&_input]:ring-0 [&_input]:hover:bg-transparent [&_input]:focus:bg-transparent"
      />
    </div>

    <ErrorMessage
      v-if="triedToSend && problem"
      class="pt-2"
      :class="pad"
      :message="problem"
    />

    <Editor
      v-model="html"
      :extensions="[CommentKit]"
      :placeholder="placeholder"
    >
      <div
        class="border-b border-outline-gray-1 py-1.5"
        :class="footer ? 'px-3' : 'px-[18px]'"
      >
        <EditorFixedMenu :items="commentToolbar" size="sm" />
      </div>
      <EditorContent
        class="max-h-64 min-h-32 overflow-y-auto py-3 [&_[contenteditable]]:shadow-none [&_[contenteditable]]:outline-none [&_[contenteditable]]:ring-0"
        :class="pad"
      />
    </Editor>

    <div
      v-if="footer"
      class="flex items-center gap-2 border-t border-outline-gray-1 px-5 py-3"
    >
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
          @click="send"
        />
      </Tooltip>
      <Button variant="ghost" label="Discard" @click="emit('discard')" />
    </div>
  </div>
</template>
