<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import {
  Badge,
  Button,
  Dropdown,
  PageHeaderBase,
  PageHeaderMobile,
  TextInput,
} from 'frappe-ui'
import PhoneOptionSheet from '../../shell/PhoneOptionSheet.vue'
import { usePhone } from '../../shell/phone'
import { rename } from '../state'
import { nodeIcon, nodeTint, type DriveNode } from '../lib/files'

const props = defineProps<{
  node: DriveNode
  backLabel: string
  backTo: string
  menu: any[]
  canRename: boolean
  canShare: boolean
  note?: string
  pager?: { index: number; total: number } | null
  showDownload?: boolean
}>()
const emit = defineEmits<{
  prev: []
  next: []
  download: []
  share: []
  fullscreen: []
}>()

const title = ref(props.node.title)
const field = ref<{ $el?: HTMLElement } | null>(null)
watch(
  () => props.node.title,
  (t) => (title.value = t),
)

function commit() {
  const next = title.value.trim()
  if (!next) {
    title.value = props.node.title
    return
  }
  if (next !== props.node.title) rename(props.node, next)
}
function revert() {
  title.value = props.node.title
  ;(document.activeElement as HTMLElement | null)?.blur()
}
async function focusTitle() {
  await nextTick()
  const input = document.querySelector<HTMLInputElement>(
    '[data-slot="document-title"] input',
  )
  input?.focus()
  input?.select()
}
defineExpose({ focusTitle })

// On a phone the header is Back, the name, Share and one menu. The menu's sheet also holds what
// the wide header spreads across buttons: download and the previous and next file.
const phone = usePhone()
const sheetOpen = ref(false)
const phoneMenu = computed(() => [
  {
    group: 'File',
    hideLabel: true,
    options: [
      ...(props.showDownload
        ? [
            {
              label: 'Download',
              icon: 'lucide-download',
              onClick: () => emit('download'),
            },
          ]
        : []),
      ...(props.pager
        ? [
            {
              label: 'Previous file',
              icon: 'lucide-chevron-left',
              disabled: props.pager.index <= 1,
              onClick: () => emit('prev'),
            },
            {
              label: 'Next file',
              icon: 'lucide-chevron-right',
              disabled: props.pager.index >= props.pager.total,
              onClick: () => emit('next'),
            },
          ]
        : []),
    ],
  },
  ...props.menu,
])
</script>

<template>
  <PageHeaderMobile v-if="phone">
    <template #prefix>
      <Button
        variant="ghost"
        icon="lucide-chevron-left"
        :route="backTo"
        :aria-label="`Back to ${backLabel}`"
      />
    </template>
    <div data-slot="document-title" class="min-w-0">
      <TextInput
        v-model="title"
        variant="ghost"
        aria-label="File name"
        :disabled="!canRename"
        class="text-lg-medium"
        @blur="commit"
        @keydown.enter.prevent="($event.target as HTMLInputElement).blur()"
        @keydown.escape.stop.prevent="revert"
      />
    </div>
    <template #suffix>
      <div class="flex items-center">
        <Button
          v-if="canShare"
          variant="ghost"
          icon="lucide-share-2"
          aria-label="Share"
          @click="emit('share')"
        />
        <Button
          variant="ghost"
          icon="lucide-ellipsis"
          aria-label="More actions"
          @click="sheetOpen = true"
        />
      </div>
      <PhoneOptionSheet
        v-model:open="sheetOpen"
        :title="node.title"
        :options="phoneMenu"
      />
    </template>
  </PageHeaderMobile>
  <PageHeaderBase
    v-else
    class="flex h-12 shrink-0 items-center gap-1.5 border-b border-outline-gray-1 bg-surface-base px-2 sm:px-3"
  >
    <Button
      variant="ghost"
      icon="lucide-chevron-left"
      :route="backTo"
      :tooltip="`Back to ${backLabel}`"
      :aria-label="`Back to ${backLabel}`"
    />
    <span
      class="size-4 shrink-0 max-sm:hidden"
      :class="[nodeIcon(node), nodeTint(node)]"
      aria-hidden="true"
    />
    <div data-slot="document-title" class="min-w-0 max-w-[28rem] flex-1">
      <TextInput
        v-model="title"
        variant="ghost"
        aria-label="File name"
        :disabled="!canRename"
        class="text-lg-medium"
        @blur="commit"
        @keydown.enter.prevent="($event.target as HTMLInputElement).blur()"
        @keydown.escape.stop.prevent="revert"
      />
    </div>
    <Badge
      v-if="node.state === 'Trashed'"
      theme="red"
      variant="subtle"
      label="Trashed"
    >
      <template #prefix
        ><span class="lucide-trash-2 size-3" aria-hidden="true"
      /></template>
    </Badge>
    <span v-if="note" class="truncate text-sm text-ink-gray-5 max-md:hidden">{{
      note
    }}</span>
    <span class="flex-1 max-sm:hidden" />
    <div v-if="pager" class="flex items-center gap-0.5">
      <Button
        variant="ghost"
        icon="lucide-chevron-left"
        tooltip="Previous file"
        aria-label="Previous file"
        :disabled="pager.index <= 1"
        @click="emit('prev')"
      />
      <span class="px-1 text-sm tabular-nums text-ink-gray-5 max-sm:hidden"
        >{{ pager.index }} of {{ pager.total }}</span
      >
      <Button
        variant="ghost"
        icon="lucide-chevron-right"
        tooltip="Next file"
        aria-label="Next file"
        :disabled="pager.index >= pager.total"
        @click="emit('next')"
      />
    </div>
    <Button
      v-if="showDownload"
      variant="ghost"
      icon="lucide-download"
      tooltip="Download"
      aria-label="Download"
      @click="emit('download')"
    />
    <Button
      v-if="showDownload"
      variant="ghost"
      icon="lucide-maximize"
      tooltip="Fullscreen"
      aria-label="Fullscreen"
      class="max-sm:hidden"
      @click="emit('fullscreen')"
    />
    <Button
      v-if="canShare"
      variant="ghost"
      icon-left="lucide-share-2"
      aria-label="Share"
      @click="emit('share')"
    >
      <span class="max-sm:hidden">Share</span>
    </Button>
    <Dropdown
      :options="menu"
      align="end"
      :button="{
        variant: 'ghost',
        icon: 'lucide-ellipsis',
        tooltip: 'More actions',
        'aria-label': 'More actions',
      }"
    />
  </PageHeaderBase>
</template>
