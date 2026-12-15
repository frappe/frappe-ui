<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { Breadcrumbs, Button, Dialog, TextInput, Tooltip } from 'frappe-ui'
import { List, ListRow } from 'frappe-ui/list'
import { byId, childrenOf, isInside, trailOf } from '../state'
import { ROOT } from '../data'
import { nodeIcon, nodeTint, type DriveNode } from '../lib/files'
import { createNode } from '../state'

const props = defineProps<{
  mode: 'move' | 'copy' | 'restore'
  items: DriveNode[]
  description?: string
}>()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ choose: [node: string, title: string] }>()

const TITLES = {
  move: 'Move to',
  copy: 'Make a copy',
  restore: 'Restore to',
} as const
const ACTIONS = {
  move: 'Move here',
  copy: 'Copy here',
  restore: 'Restore here',
} as const

const current = ref(ROOT)
const newFolderTitle = ref<string | null>(null)

watch(open, (isOpen) => {
  if (!isOpen) return
  newFolderTitle.value = null
  const first = props.items[0]
  const start = first && props.mode !== 'restore' ? byId(first.parent) : null
  current.value =
    start && start.state === 'Active' && start.space === 'personal'
      ? start.id
      : ROOT
})

const trail = computed(() =>
  current.value === ROOT ? [] : trailOf(current.value),
)
const crumbs = computed(() => [
  { label: 'My files', onClick: () => go(ROOT) },
  ...trail.value.map((n, i) => ({
    label: n.title,
    onClick: i === trail.value.length - 1 ? undefined : () => go(n.id),
  })),
])
const folders = computed(() =>
  childrenOf(current.value).filter(
    (n) => n.kind === 'folder' && n.state === 'Active',
  ),
)
const moving = (n: DriveNode) =>
  props.mode === 'move' && props.items.some((i) => i.id === n.id)
const blocked = (n: DriveNode) =>
  moving(n) ||
  (props.mode === 'move' && props.items.some((i) => isInside(n.id, i.id)))

function go(id: string) {
  current.value = id
  newFolderTitle.value = null
}
function back() {
  const t = trail.value
  go(t.length > 1 ? t[t.length - 2].id : ROOT)
}

const targetTitle = computed(() =>
  current.value === ROOT
    ? 'My files'
    : (byId(current.value)?.title ?? 'My files'),
)
const refusal = computed(() => {
  if (props.mode !== 'move') return ''
  const same = props.items.every((i) => i.parent === current.value)
  if (same)
    return props.items.length === 1
      ? 'This item is already in this folder.'
      : 'These items are already in this folder.'
  if (props.items.some((i) => isInside(current.value, i.id)))
    return 'A folder cannot be moved into itself.'
  return ''
})

async function startNewFolder() {
  newFolderTitle.value = 'Untitled folder'
  await nextTick()
  requestAnimationFrame(() =>
    document
      .querySelector<HTMLInputElement>('#picker-new-folder input')
      ?.select(),
  )
}
function createFolder() {
  const title = (newFolderTitle.value ?? '').trim()
  if (!title) return
  const node = createNode(current.value, 'folder', title)
  newFolderTitle.value = null
  go(node.id)
}
function choose() {
  emit('choose', current.value, targetTitle.value)
}
</script>

<template>
  <Dialog v-model:open="open" :title="TITLES[mode]" size="lg">
    <div class="flex flex-col gap-4">
      <p v-if="description" class="text-p-base text-ink-gray-7">
        {{ description }}
      </p>
      <div class="overflow-hidden rounded-6 border border-outline-gray-1">
        <div
          class="flex h-11 items-center gap-1 border-b border-outline-gray-1 pe-1.5 ps-1.5"
        >
          <Button
            variant="ghost"
            icon="lucide-arrow-left"
            label="Back"
            :disabled="trail.length < 1"
            @click="back"
          />
          <Breadcrumbs :items="crumbs" class="min-w-0 flex-1" />
          <Button
            variant="ghost"
            icon="lucide-folder-plus"
            tooltip="New folder"
            aria-label="New folder"
            :disabled="newFolderTitle !== null"
            @click="startNewFolder"
          />
        </div>
        <div class="h-72 overflow-y-auto overscroll-contain p-1.5">
          <form
            v-if="newFolderTitle !== null"
            id="picker-new-folder"
            class="flex h-11 items-center gap-2.5 px-2 sm:h-9"
            @submit.prevent="createFolder"
          >
            <span
              class="lucide-folder size-4 shrink-0 text-ink-gray-6"
              aria-hidden="true"
            />
            <TextInput
              v-model="newFolderTitle"
              class="min-w-0 flex-1"
              aria-label="Folder name"
              @keydown.escape.stop.prevent="newFolderTitle = null"
            />
            <Button type="submit" label="Create" />
          </form>
          <p
            v-else-if="!folders.length"
            class="flex h-full items-center justify-center px-4 text-center text-p-sm text-ink-gray-5"
          >
            No folders inside
          </p>
          <List
            v-if="folders.length"
            divider="none"
            class="list-gap-2.5 list-row-px-2"
            :aria-label="`Folders in ${targetTitle}`"
          >
            <ListRow
              v-for="node in folders"
              :key="node.id"
              class="h-11 text-lg sm:h-9 sm:text-base"
              :class="
                blocked(node)
                  ? 'cursor-not-allowed text-ink-gray-4'
                  : 'text-ink-gray-8'
              "
              v-bind="blocked(node) ? {} : { onClick: () => go(node.id) }"
            >
              <span
                class="size-4 shrink-0"
                :class="[
                  nodeIcon(node),
                  blocked(node) ? 'text-ink-gray-4' : nodeTint(node),
                ]"
                aria-hidden="true"
              />
              <Tooltip :text="node.title"
                ><span class="min-w-0 truncate">{{ node.title }}</span></Tooltip
              >
              <span
                v-if="blocked(node)"
                class="shrink-0 text-sm text-ink-gray-4"
                >Being moved</span
              >
              <span
                v-else
                class="lucide-chevron-right size-4 shrink-0 text-ink-gray-4"
                aria-hidden="true"
              />
            </ListRow>
          </List>
        </div>
      </div>
    </div>
    <template #actions>
      <div class="flex flex-wrap items-center justify-end gap-x-2 gap-y-3">
        <p
          v-if="refusal"
          class="min-w-0 basis-full text-p-sm text-ink-gray-5 sm:flex-1 sm:basis-auto"
          role="status"
        >
          {{ refusal }}
        </p>
        <Button label="Cancel" @click="open = false" />
        <Button
          variant="solid"
          theme="gray"
          :label="ACTIONS[mode]"
          :disabled="!!refusal"
          @click="choose"
        />
      </div>
    </template>
  </Dialog>
</template>
