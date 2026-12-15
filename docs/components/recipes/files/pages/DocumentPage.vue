<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import dayjs from 'dayjs'
import { BottomSheet, Button, dialog, toast } from 'frappe-ui'
import DocumentHeader from '../components/DocumentHeader.vue'
import DocumentSidePanel from '../components/DocumentSidePanel.vue'
import NodeDialogs from '../components/NodeDialogs.vue'
import PageState from '../components/PageState.vue'
import { byId, pathOf, purge, star, threads, trash, versions } from '../state'
import { ME, Q4_BODY, ROOT, SHARED_ROOT, personOf } from '../data'
import { fileMenu } from '../lib/fileMenu'
import { can } from '../lib/menu'

const props = defineProps<{ id: string }>()
const router = useRouter()
const isDesktop = useMediaQuery('(min-width: 768px)')
const dialogs = ref<InstanceType<typeof NodeDialogs>>()
const header = ref<InstanceType<typeof DocumentHeader>>()

const node = computed(() => byId(props.id))
const parent = computed(() => (node.value ? byId(node.value.parent) : null))
const backTo = computed(() => {
  const n = node.value
  if (!n) return '/'
  if (n.parent === ROOT) return n.state === 'Trashed' ? '/trash' : '/'
  if (n.parent === SHARED_ROOT) return '/shared-with-me'
  return parent.value ? pathOf(parent.value) : '/'
})
const backLabel = computed(() =>
  !node.value || node.value.parent === ROOT
    ? 'My files'
    : node.value.parent === SHARED_ROOT
      ? 'Shared with me'
      : (parent.value?.title ?? 'My files'),
)

const panel = ref<'comments' | 'versions' | null>(null)
const viewing = ref<number | null>(null)
const viewed = computed(
  () => versions.value.find((v) => v.seq === viewing.value) ?? null,
)
const openThreads = computed(
  () => threads.value.filter((t) => !t.resolved).length,
)
const sheetOpen = computed({
  get: () => !isDesktop.value && !!panel.value,
  set: (v) => {
    if (!v) panel.value = null
  },
})

function toggle(p: 'comments' | 'versions') {
  panel.value = panel.value === p ? null : p
}
function restoreVersion(seq: number) {
  const v = versions.value.find((x) => x.seq === seq)
  if (!v) return
  const next = Math.max(...versions.value.map((x) => x.seq)) + 1
  versions.value.unshift({
    seq: next,
    label: '',
    author: ME.id,
    at: dayjs().toISOString(),
  })
  viewing.value = null
  toast.success('Version restored')
}
async function copyLink() {
  try {
    await navigator.clipboard?.writeText(location.href)
  } catch {}
  toast.success('Link copied')
}
function leave() {
  router.replace(backTo.value)
}

const menu = computed(() =>
  node.value
    ? fileMenu(node.value, {
        copyLink,
        details: () => dialogs.value?.details(node.value!),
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
        panels: [
          {
            label: 'Comments',
            icon: 'lucide-messages-square',
            selected: panel.value === 'comments',
            onClick: () => toggle('comments'),
          },
          {
            label: 'Versions',
            icon: 'lucide-history',
            selected: panel.value === 'versions',
            onClick: () => toggle('versions'),
          },
        ],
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
      description="This document is not available."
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
        :note="`Edited ${dayjs(node.modified).fromNow()}`"
        @share="dialogs?.share(node)"
      />
      <div
        v-if="viewed"
        class="flex min-h-10 shrink-0 items-center gap-2 border-b border-outline-blue-1 bg-surface-blue-2 px-3 py-1 text-base text-ink-blue-8 sm:px-5"
        role="status"
      >
        <span class="min-w-0 flex-1 truncate"
          >Viewing
          {{ viewed.label || dayjs(viewed.at).format('MMM D, h:mm A') }}</span
        >
        <Button
          variant="ghost"
          icon="lucide-undo-2"
          tooltip="Restore this version"
          aria-label="Restore this version"
          @click="restoreVersion(viewed.seq)"
        />
        <Button
          variant="subtle"
          size="sm"
          label="Back to current"
          @click="viewing = null"
        />
      </div>

      <div class="flex min-h-0 flex-1">
        <main class="min-w-0 flex-1 overflow-y-auto">
          <article class="mx-auto max-w-[770px] px-4 pb-24 pt-8 sm:px-6">
            <h1 class="text-3xl text-ink-gray-9">{{ node.title }}</h1>
            <p class="mt-1 text-sm text-ink-gray-5">
              {{ personOf(node.owner).full_name }}
            </p>
            <section v-for="s in Q4_BODY" :key="s.h" class="mt-6">
              <h2 class="text-xl-semibold text-ink-gray-9">{{ s.h }}</h2>
              <p class="mt-2 text-p-base text-ink-gray-8">{{ s.p }}</p>
            </section>
          </article>
        </main>
        <aside
          v-if="isDesktop && panel"
          class="w-80 shrink-0 border-s border-outline-gray-1"
          :aria-label="panel === 'comments' ? 'Comments' : 'Versions'"
        >
          <DocumentSidePanel
            :panel="panel"
            :viewing="viewing"
            @close="panel = null"
            @view="viewing = $event"
            @restore="restoreVersion"
          />
        </aside>
      </div>

      <p v-if="openThreads" class="sr-only">{{ openThreads }} open comments</p>
    </template>

    <BottomSheet
      v-model:open="sheetOpen"
      :title="panel === 'versions' ? 'Versions' : 'Comments'"
    >
      <div v-if="panel" class="-mx-4 h-[60vh]">
        <DocumentSidePanel
          :panel="panel"
          :viewing="viewing"
          @close="panel = null"
          @view="viewing = $event"
          @restore="restoreVersion"
        />
      </div>
    </BottomSheet>
    <NodeDialogs ref="dialogs" />
  </div>
</template>
