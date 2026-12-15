<script setup lang="ts">
import { computed, ref } from 'vue'
import dayjs from 'dayjs'
import { Avatar, Button, Dropdown, TextInput, toast } from 'frappe-ui'
import { List, ListRow } from 'frappe-ui/list'
import { threads, versions } from '../state'
import { ME, personOf, type Version } from '../data'

const props = defineProps<{
  panel: 'comments' | 'versions'
  viewing: number | null
}>()
const emit = defineEmits<{
  close: []
  view: [seq: number | null]
  restore: [seq: number]
}>()

// ------------------------------------------------------------ comments
const drafting = ref(false)
const draft = ref('')
const showResolved = ref(false)
const replyFor = ref<string | null>(null)
const reply = ref('')
const editing = ref<{ thread: string; id: string; text: string } | null>(null)

const open = computed(() => threads.value.filter((t) => !t.resolved))
const resolved = computed(() => threads.value.filter((t) => t.resolved))
const when = (at: string) => dayjs(at).fromNow()

function cancelDraft() {
  drafting.value = false
  draft.value = ''
}
function addThread() {
  if (!draft.value.trim()) return
  threads.value.unshift({
    id: `t${Date.now()}`,
    resolved: false,
    unread: false,
    comments: [
      {
        id: `c${Date.now()}`,
        author: ME.id,
        at: dayjs().toISOString(),
        content: draft.value.trim(),
      },
    ],
  })
  draft.value = ''
  drafting.value = false
}
function addReply(threadId: string) {
  const t = threads.value.find((x) => x.id === threadId)
  if (!t || !reply.value.trim()) return
  t.comments.push({
    id: `c${Date.now()}`,
    author: ME.id,
    at: dayjs().toISOString(),
    content: reply.value.trim(),
  })
  reply.value = ''
}
function toggle(threadId: string) {
  const t = threads.value.find((x) => x.id === threadId)
  if (!t) return
  t.resolved = !t.resolved
  t.unread = false
}
function removeThread(threadId: string) {
  threads.value = threads.value.filter((t) => t.id !== threadId)
  toast.success('Comment deleted')
}
function startEdit(threadId: string) {
  const t = threads.value.find((x) => x.id === threadId)
  if (t)
    editing.value = {
      thread: threadId,
      id: t.comments[0].id,
      text: t.comments[0].content,
    }
}
function saveEdit() {
  const e = editing.value
  const t = threads.value.find((x) => x.id === e?.thread)
  const c = t?.comments.find((x) => x.id === e?.id)
  if (c && e) {
    c.content = e.text.trim() || c.content
    ;(c as any).edited = true
  }
  editing.value = null
}
const menuFor = (id: string) => [
  {
    group: `edit-${id}`,
    hideLabel: true,
    options: [
      { label: 'Edit', icon: 'lucide-pencil', onClick: () => startEdit(id) },
      {
        label: 'Delete',
        icon: 'lucide-trash-2',
        theme: 'red',
        onClick: () => removeThread(id),
      },
    ],
  },
]

// ------------------------------------------------------------ versions
const saving = ref(false)
const label = ref('')
const renaming = ref<{ seq: number; text: string } | null>(null)
function saveVersion() {
  const seq = Math.max(...versions.value.map((v) => v.seq)) + 1
  versions.value.unshift({
    seq,
    label: label.value.trim(),
    author: ME.id,
    at: dayjs().toISOString(),
  })
  label.value = ''
  saving.value = false
  toast.success('Version saved')
}
function commitRename() {
  const r = renaming.value
  const v = versions.value.find((x) => x.seq === r?.seq)
  if (v && r) v.label = r.text.trim()
  renaming.value = null
}
const sections = computed(() => {
  const groups = new Map<string, Version[]>()
  for (const v of versions.value) {
    const d = dayjs(v.at)
    const key = d.isSame(dayjs(), 'day')
      ? 'Today'
      : d.isSame(dayjs().subtract(1, 'day'), 'day')
        ? 'Yesterday'
        : d.format('ddd, MMM D')
    groups.set(key, [...(groups.get(key) ?? []), v])
  }
  return [...groups.entries()].map(([name, items]) => ({ name, items }))
})
const versionMenu = (v: Version) => [
  {
    group: `v-${v.seq}`,
    hideLabel: true,
    options: [
      {
        label: 'Rename',
        icon: 'lucide-pencil',
        onClick: () => (renaming.value = { seq: v.seq, text: v.label }),
      },
      {
        label: 'Download',
        icon: 'lucide-download',
        onClick: () => toast.success('Downloading version'),
      },
    ],
  },
]
</script>

<template>
  <div class="flex h-full min-h-0 flex-col bg-surface-base">
    <div
      class="flex h-12 shrink-0 items-center justify-between border-b border-outline-gray-1 ps-4 pe-2"
    >
      <h2 class="text-base-semibold text-ink-gray-8">
        {{ panel === 'comments' ? 'Comments' : 'Versions' }}
      </h2>
      <Button
        variant="ghost"
        icon="lucide-x"
        aria-label="Close panel"
        tooltip="Close panel"
        @click="emit('close')"
      />
    </div>

    <!-- Comments -->
    <div
      v-if="panel === 'comments'"
      class="min-h-0 flex-1 space-y-3 overflow-y-auto p-3"
    >
      <div class="space-y-2">
        <TextInput
          v-model="draft"
          placeholder="Add a comment"
          aria-label="New comment"
          @focus="drafting = true"
          @keydown.enter.prevent="addThread"
        />
        <div v-if="drafting" class="flex justify-end gap-2">
          <Button label="Cancel" @click="cancelDraft" />
          <Button
            variant="outline"
            label="Comment"
            :disabled="!draft.trim()"
            @click="addThread"
          />
        </div>
      </div>

      <p
        v-if="!open.length"
        class="px-1 py-6 text-center text-p-sm text-ink-gray-5"
      >
        No open comments. Add one above.
      </p>
      <ul class="space-y-2">
        <li
          v-for="t in open"
          :key="t.id"
          class="group/thread rounded-5 border border-outline-gray-1 p-3"
        >
          <div class="flex items-start gap-2">
            <Avatar
              :label="personOf(t.comments[0].author).full_name"
              size="md"
            />
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5">
                <span class="truncate text-base-medium text-ink-gray-8">{{
                  personOf(t.comments[0].author).full_name
                }}</span>
                <span
                  v-if="t.unread"
                  class="size-1.5 shrink-0 rounded-full bg-surface-amber-7"
                  aria-label="Unread"
                />
                <span class="shrink-0 text-sm text-ink-gray-5">{{
                  when(t.comments[0].at)
                }}</span>
                <span
                  v-if="(t.comments[0] as any).edited"
                  class="shrink-0 text-sm text-ink-gray-5"
                  >(edited)</span
                >
              </div>
            </div>
            <div
              class="flex shrink-0 opacity-0 transition-opacity focus-within:opacity-100 group-hover/thread:opacity-100 [@media(hover:none)]:opacity-100"
            >
              <Button
                variant="ghost"
                icon="lucide-check"
                tooltip="Resolve"
                aria-label="Resolve"
                @click="toggle(t.id)"
              />
              <Dropdown
                :options="menuFor(t.id)"
                align="end"
                :button="{
                  variant: 'ghost',
                  icon: 'lucide-ellipsis',
                  'aria-label': 'Comment actions',
                }"
              />
            </div>
          </div>
          <blockquote
            v-if="t.quote"
            class="mt-2 border-s-2 border-outline-gray-3 ps-2 text-p-sm text-ink-gray-6"
          >
            {{ t.quote }}
          </blockquote>
          <div v-if="editing?.thread === t.id" class="mt-2 space-y-2">
            <TextInput
              v-model="editing.text"
              aria-label="Edit comment"
              @keydown.enter.prevent="saveEdit"
            />
            <div class="flex justify-end gap-2">
              <Button label="Cancel" @click="editing = null" />
              <Button variant="outline" label="Save" @click="saveEdit" />
            </div>
          </div>
          <p v-else class="mt-2 text-p-base text-ink-gray-8">
            {{ t.comments[0].content }}
          </p>
          <ul
            v-if="t.comments.length > 1"
            class="mt-3 space-y-3 border-t border-outline-gray-1 pt-3"
          >
            <li
              v-for="c in t.comments.slice(1)"
              :key="c.id"
              class="flex items-start gap-2"
            >
              <Avatar :label="personOf(c.author).full_name" size="sm" />
              <div class="min-w-0 flex-1">
                <p class="text-sm text-ink-gray-5">
                  <span class="text-base-medium text-ink-gray-8">{{
                    personOf(c.author).full_name
                  }}</span>
                  · {{ when(c.at) }}
                </p>
                <p class="text-p-base text-ink-gray-8">{{ c.content }}</p>
              </div>
            </li>
          </ul>
          <p v-if="t.comments.length > 1" class="sr-only">
            {{ t.comments.length - 1 }} replies
          </p>
          <div class="mt-3">
            <TextInput
              :model-value="replyFor === t.id ? reply : ''"
              placeholder="Reply"
              aria-label="Reply"
              @focus="replyFor !== t.id && ((replyFor = t.id), (reply = ''))"
              @update:model-value="reply = $event"
              @keydown.enter.prevent="addReply(t.id)"
            />
          </div>
        </li>
      </ul>

      <div v-if="resolved.length">
        <button
          type="button"
          class="flex items-center gap-1 px-1 text-sm text-ink-gray-5 transition-colors hover:text-ink-gray-7"
          :aria-expanded="showResolved"
          @click="showResolved = !showResolved"
        >
          <span
            class="size-3.5"
            :class="
              showResolved ? 'lucide-chevron-down' : 'lucide-chevron-right'
            "
            aria-hidden="true"
          />
          Resolved ({{ resolved.length }})
        </button>
        <ul v-if="showResolved" class="mt-2 space-y-2">
          <li
            v-for="t in resolved"
            :key="t.id"
            class="group/thread rounded-5 bg-surface-gray-1 p-3"
          >
            <div class="flex items-center gap-2">
              <Avatar
                :label="personOf(t.comments[0].author).full_name"
                size="sm"
              />
              <span
                class="min-w-0 flex-1 truncate text-base-medium text-ink-gray-7"
                >{{ personOf(t.comments[0].author).full_name }}</span
              >
              <Button
                variant="ghost"
                icon="lucide-rotate-ccw"
                tooltip="Reopen"
                aria-label="Reopen"
                @click="toggle(t.id)"
              />
            </div>
            <blockquote
              v-if="t.quote"
              class="mt-2 border-s-2 border-outline-gray-3 ps-2 text-p-sm text-ink-gray-6"
            >
              {{ t.quote }}
            </blockquote>
            <p class="mt-2 text-p-base text-ink-gray-7">
              {{ t.comments[0].content }}
            </p>
          </li>
        </ul>
      </div>
    </div>

    <!-- Versions -->
    <div v-else class="min-h-0 flex-1 overflow-y-auto p-3">
      <div
        class="flex items-center gap-2 rounded-5 border border-outline-gray-1 py-2 ps-3 pe-2"
        :class="viewing === null ? 'bg-surface-gray-1' : ''"
      >
        <div class="min-w-0 flex-1">
          <p class="text-base-medium text-ink-gray-8">Current version</p>
          <p class="text-sm text-ink-gray-5">
            {{ personOf('anika').full_name }} · {{ when(versions[0].at) }}
          </p>
        </div>
        <Button
          variant="ghost"
          icon="lucide-bookmark"
          tooltip="Save version"
          aria-label="Save version"
          @click="saving = !saving"
        />
      </div>
      <div v-if="saving" class="mt-2 flex items-center gap-2">
        <TextInput
          v-model="label"
          placeholder="Version name (optional)"
          aria-label="Version name"
          class="flex-1"
          autofocus
          @keydown.enter.prevent="saveVersion"
        />
        <Button variant="outline" label="Save" @click="saveVersion" />
      </div>
      <p
        v-if="!versions.length"
        class="px-1 py-6 text-center text-p-sm text-ink-gray-5"
      >
        No versions yet.
      </p>
      <section v-for="s in sections" :key="s.name" class="mt-4">
        <h3 class="mb-1 px-1 text-sm text-ink-gray-5">{{ s.name }}</h3>
        <List
          :columns="['minmax(0,1fr)']"
          divider="none"
          class="flex flex-col gap-0.5 list-row-px-0"
        >
          <ListRow v-for="v in s.items" :key="v.seq">
            <div
              class="group/version flex items-center gap-1 rounded-4 ps-2 pe-1 transition-colors hover:bg-surface-gray-1"
              :class="viewing === v.seq ? 'bg-surface-gray-2' : ''"
            >
              <div v-if="renaming?.seq === v.seq" class="flex-1 py-1.5">
                <TextInput
                  v-model="renaming.text"
                  aria-label="Version name"
                  autofocus
                  @keydown.enter.prevent="commitRename"
                  @keydown.escape.stop.prevent="renaming = null"
                  @blur="commitRename"
                />
              </div>
              <button
                v-else
                type="button"
                class="min-w-0 flex-1 py-1.5 text-start"
                @click="emit('view', v.seq)"
              >
                <span class="block truncate text-base text-ink-gray-8">{{
                  v.label || dayjs(v.at).format('h:mm A')
                }}</span>
                <span class="block truncate text-sm text-ink-gray-5"
                  >{{ personOf(v.author).full_name }} ·
                  {{ dayjs(v.at).format('h:mm A') }}</span
                >
              </button>
              <div
                class="flex shrink-0 opacity-0 transition-opacity focus-within:opacity-100 group-hover/version:opacity-100 [@media(hover:none)]:opacity-100"
              >
                <Button
                  variant="ghost"
                  icon="lucide-undo-2"
                  tooltip="Restore this version"
                  aria-label="Restore this version"
                  @click="emit('restore', v.seq)"
                />
                <Dropdown
                  :options="versionMenu(v)"
                  align="end"
                  :button="{
                    variant: 'ghost',
                    icon: 'lucide-ellipsis',
                    'aria-label': 'Version actions',
                  }"
                />
              </div>
            </div>
          </ListRow>
        </List>
      </section>
    </div>
  </div>
</template>
