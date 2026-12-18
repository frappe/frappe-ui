<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import dayjs from 'dayjs'
import { Button, TabButtons, dialog, toast } from 'frappe-ui'
import DocumentHeader from '../components/DocumentHeader.vue'
import NodeDialogs from '../components/NodeDialogs.vue'
import PageState from '../components/PageState.vue'
import {
  byId,
  childrenOf,
  markOpened,
  pathOf,
  purge,
  star,
  trash,
} from '../state'
import { ROOT, SHARED_ROOT } from '../data'
import { fileMenu } from '../lib/fileMenu'
import { can } from '../lib/menu'
import { fileType, formatBytes, nodeIcon, previewKind } from '../lib/files'

const props = defineProps<{ id: string }>()
const router = useRouter()
const dialogs = ref<InstanceType<typeof NodeDialogs>>()
const header = ref<InstanceType<typeof DocumentHeader>>()
const versionInput = ref<HTMLInputElement>()
const mode = ref('preview')

const node = computed(() => byId(props.id))
const parent = computed(() => (node.value ? byId(node.value.parent) : null))
const backTo = computed(() => {
  const n = node.value
  if (!n) return '/'
  if (n.parent === ROOT) return n.state === 'Trashed' ? '/trash' : '/'
  if (n.parent === SHARED_ROOT) return '/shared-with-me'
  return parent.value ? pathOf(parent.value) : '/'
})
const backLabel = computed(() => {
  const n = node.value
  if (!n) return 'My files'
  if (n.parent === ROOT) return n.state === 'Trashed' ? 'Trash' : 'My files'
  if (n.parent === SHARED_ROOT) return 'Shared with me'
  return parent.value?.title ?? 'My files'
})

const siblings = computed(() => {
  const n = node.value
  if (!n) return []
  return childrenOf(n.parent).filter(
    (x) => x.kind === 'file' && x.state === n.state,
  )
})
const pager = computed(() => {
  const i = siblings.value.findIndex((x) => x.id === props.id)
  return siblings.value.length > 1 && i >= 0
    ? { index: i + 1, total: siblings.value.length }
    : null
})
function step(delta: number) {
  const i = siblings.value.findIndex((x) => x.id === props.id)
  const next = siblings.value[i + delta]
  if (next) router.replace(pathOf(next))
}

if (node.value && node.value.state === 'Active') markOpened(node.value)

const kind = computed(() => (node.value ? previewKind(node.value) : 'none'))
const isEmpty = computed(() => !!node.value && node.value.size === 0)
const body = computed(() => node.value?.text ?? '')

// A very small markdown reader: headings, lists and paragraphs.
const blocks = computed(() => {
  const out: { tag: 'h1' | 'h2' | 'li' | 'oli' | 'p'; text: string }[] = []
  for (const line of body.value.split('\n')) {
    if (!line.trim()) continue
    if (line.startsWith('## ')) out.push({ tag: 'h2', text: line.slice(3) })
    else if (line.startsWith('# ')) out.push({ tag: 'h1', text: line.slice(2) })
    else if (/^- /.test(line)) out.push({ tag: 'li', text: line.slice(2) })
    else if (/^\d+\. /.test(line))
      out.push({ tag: 'oli', text: line.replace(/^\d+\. /, '') })
    else out.push({ tag: 'p', text: line })
  }
  return out
})

async function copyLink() {
  try {
    await navigator.clipboard?.writeText(location.href)
  } catch {}
  toast.success('Link copied')
}
function download() {
  const n = node.value
  if (!n) return
  if (n.text || n.preview) {
    const a = document.createElement('a')
    a.href =
      n.preview ??
      URL.createObjectURL(
        new Blob([n.text ?? ''], { type: n.mime ?? 'text/plain' }),
      )
    a.download = n.title
    a.click()
  } else toast.success(`Downloading “${n.title}”`)
}
function fullscreen() {
  document.querySelector('[data-slot="preview-body"]')?.requestFullscreen?.()
}
function uploadVersion(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  const n = node.value
  if (!file || !n) return
  dialog.confirm({
    title: 'Upload new version?',
    message: `This replaces ${n.title}. The current file is not kept.`,
    confirmLabel: 'Upload',
    onConfirm: () => {
      n.size = file.size
      n.modified = dayjs().toISOString()
      toast.success('New version uploaded')
    },
  })
}
function leave() {
  router.replace(backTo.value)
}

const menu = computed(() =>
  node.value
    ? fileMenu(node.value, {
        copyLink,
        details: () => dialogs.value?.details(node.value!),
        uploadVersion: () => versionInput.value?.click(),
        rename: () => header.value?.focusTitle(),
        move: () => dialogs.value?.move(node.value!),
        copy: () => dialogs.value?.copy(node.value!),
        star: () => star([node.value!]),
        trash: () => {
          trash([node.value!])
          leave()
        },
        restore: () => dialogs.value?.restore(node.value!),
        purge: () =>
          dialog.danger({
            title: 'Delete forever?',
            message: 'You cannot undo this.',
            confirmLabel: 'Delete forever',
            onConfirm: () => {
              purge([node.value!])
              leave()
            },
          }),
      })
    : [],
)
</script>

<template>
  <div class="flex h-full min-h-0 flex-col">
    <PageState
      v-if="!node"
      icon="lucide-file-question"
      title="No preview"
      description="This file is not available."
    >
      <Button label="Back to My files" route="/" />
    </PageState>
    <template v-else>
      <DocumentHeader
        ref="header"
        :node="node"
        :back-label="backLabel"
        :back-to="backTo"
        :menu="menu"
        :can-rename="can(node).rename"
        :can-share="can(node).share"
        :pager="pager"
        show-download
        @prev="step(-1)"
        @next="step(1)"
        @download="download"
        @fullscreen="fullscreen"
        @share="dialogs?.share(node)"
      />
      <div
        v-if="kind === 'markdown' && !isEmpty"
        class="flex h-11 shrink-0 items-center border-b border-outline-gray-1 px-3 sm:px-5"
      >
        <TabButtons
          v-model="mode"
          :options="[
            { label: 'Preview', value: 'preview' },
            { label: 'Source', value: 'source' },
          ]"
        />
      </div>

      <main
        data-slot="preview-body"
        class="min-h-0 flex-1 overflow-auto bg-surface-gray-1"
      >
        <!-- Empty file -->
        <PageState
          v-if="isEmpty"
          icon="lucide-file-question"
          title="Empty file"
          description="This file has no content."
        />

        <!-- Image -->
        <div
          v-else-if="kind === 'image' && node.preview"
          class="flex min-h-full items-center justify-center p-4 sm:p-8"
        >
          <img
            :src="node.preview"
            :alt="node.title"
            class="max-h-[calc(100vh-10rem)] max-w-full rounded-4 object-contain"
          />
        </div>

        <!-- PDF: page placeholders in place of the viewer -->
        <div
          v-else-if="kind === 'pdf'"
          class="mx-auto flex max-w-[820px] flex-col gap-4 p-4 sm:p-8"
          role="document"
          :aria-label="`Preview of ${node.title}`"
        >
          <div
            v-for="page in 3"
            :key="page"
            class="aspect-[1/1.35] w-full rounded-4 border border-outline-gray-1 bg-surface-base p-8 sm:p-14"
          >
            <div class="h-4 w-2/5 rounded-1 bg-surface-gray-3" />
            <div class="mt-8 space-y-3">
              <div
                v-for="line in 11"
                :key="line"
                class="h-2.5 rounded-1 bg-surface-gray-2"
                :style="{
                  width: `${[100, 94, 98, 88, 100, 72, 96, 90, 100, 64, 80][line - 1]}%`,
                }"
              />
            </div>
            <p class="mt-10 text-center text-sm tabular-nums text-ink-gray-4">
              {{ page }}
            </p>
          </div>
        </div>

        <!-- Markdown -->
        <article
          v-else-if="kind === 'markdown' && mode === 'preview'"
          class="mx-auto max-w-[770px] px-4 py-8 sm:px-6"
        >
          <template v-for="(b, i) in blocks" :key="i">
            <h1 v-if="b.tag === 'h1'" class="mb-3 text-3xl text-ink-gray-9">
              {{ b.text }}
            </h1>
            <h2
              v-else-if="b.tag === 'h2'"
              class="mb-2 mt-6 text-xl-semibold text-ink-gray-9"
            >
              {{ b.text }}
            </h2>
            <p
              v-else-if="b.tag === 'li'"
              class="flex gap-2 text-p-base text-ink-gray-8"
            >
              <span class="text-ink-gray-4">•</span>{{ b.text }}
            </p>
            <p
              v-else-if="b.tag === 'oli'"
              class="flex gap-2 text-p-base text-ink-gray-8"
            >
              <span class="text-ink-gray-4">–</span>{{ b.text }}
            </p>
            <p v-else class="mb-2 text-p-base text-ink-gray-8">{{ b.text }}</p>
          </template>
        </article>

        <!-- Text, code, CSV, markdown source -->
        <pre
          v-else-if="(kind === 'text' || kind === 'markdown') && body"
          class="mx-auto max-w-[940px] whitespace-pre-wrap break-words p-4 font-mono text-sm leading-6 text-ink-gray-8 sm:p-8"
          >{{ body }}</pre
        >

        <!-- Fallback -->
        <PageState
          v-else
          icon="lucide-file-question"
          title="No preview"
          description="Download this file to open it."
        >
          <p class="text-sm tabular-nums text-ink-gray-5">
            {{ formatBytes(node.size) }}
          </p>
          <Button
            icon-left="lucide-download"
            label="Download"
            @click="download"
          />
        </PageState>
      </main>
    </template>

    <input
      ref="versionInput"
      type="file"
      class="hidden"
      tabindex="-1"
      @change="uploadVersion"
    />
    <NodeDialogs ref="dialogs" />
  </div>
</template>
