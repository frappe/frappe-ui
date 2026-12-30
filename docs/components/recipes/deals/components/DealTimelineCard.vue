<script setup>
import { Avatar, Button, Divider, Tooltip } from 'frappe-ui'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import { CommentKit, Editor, EditorContent } from 'frappe-ui/editor'
import { imageOf, richText, ui } from '../lib/deals'
import { toast } from 'frappe-ui'
import { useMediaQuery } from '@vueuse/core'

// One email or team comment card in the timeline. An email is outlined and
// white with a divider; a comment sits on gray, header included, with no divider.
defineProps({
  item: { type: Object, required: true },
})
const extensions = [CommentKit]
const narrow = useMediaQuery('(max-width: 639px)')

const whoOf = (item) => (item.type === 'email' ? item.from : item.actor)
const toLine = (item) =>
  `to ${item.to}${item.cc?.length ? `, +${item.cc.length}` : ''}`
const recipients = (item) => [item.to, ...(item.cc ?? [])].join(', ')

function reply() {
  ui.focus++
}
const moreMenu = [
  {
    label: 'Copy link',
    icon: 'lucide-link',
    onClick: async () => {
      try {
        await navigator.clipboard.writeText(window.location.href)
      } catch {}
      toast.success('Link copied')
    },
  },
]
const menuOf = (item) => [
  ...(narrow.value && item.type === 'email'
    ? [
        { label: 'Reply', icon: 'lucide-reply', onClick: reply },
        { label: 'Reply all', icon: 'lucide-reply-all', onClick: reply },
      ]
    : []),
  ...moreMenu,
]
</script>

<template>
  <div
    class="min-w-0 overflow-hidden rounded-5 border"
    :class="
      item.type === 'comment'
        ? 'border-transparent bg-surface-gray-1'
        : 'border-outline-gray-2 bg-surface-base'
    "
  >
    <!-- Phone: avatar before the name, the time under it, one menu. -->
    <div v-if="narrow" class="flex items-start gap-2 py-2 pl-3 pr-1">
      <Avatar
        :image="imageOf(whoOf(item))"
        :label="whoOf(item)"
        size="xs"
        class="mt-0.5 shrink-0"
      />
      <div class="min-w-0 flex-1">
        <div class="break-words text-base-medium text-ink-gray-8">
          {{ whoOf(item) }}
        </div>
        <!-- The address truncates; the time never does. -->
        <div class="flex min-w-0 items-center gap-1 text-sm text-ink-gray-5">
          <template v-if="item.type === 'email'">
            <Tooltip :text="recipients(item)">
              <span class="min-w-0 truncate">{{ toLine(item) }}</span>
            </Tooltip>
            <span class="shrink-0" aria-hidden="true">·</span>
          </template>
          <span class="shrink-0 tabular-nums">{{ item.time }}</span>
        </div>
      </div>
      <PhoneDropdown :options="menuOf(item)" align="end">
        <Button
          size="lg"
          variant="ghost"
          class="-my-1 shrink-0"
          icon="lucide-ellipsis"
          aria-label="More actions"
        />
      </PhoneDropdown>
    </div>
    <div v-else class="flex h-10 items-center gap-2 pl-3 pr-3">
      <template v-if="item.type === 'email'">
        <Tooltip :text="item.email">
          <span
            class="max-w-xs shrink-0 truncate text-base-medium text-ink-gray-8"
          >
            {{ item.from }}
          </span>
        </Tooltip>
        <Tooltip :text="recipients(item)">
          <span class="min-w-0 truncate text-base text-ink-gray-5">{{
            toLine(item)
          }}</span>
        </Tooltip>
      </template>
      <span v-else class="min-w-0 truncate text-base-medium text-ink-gray-8">
        {{ item.actor }}
      </span>
      <span class="flex-1" />
      <template v-if="item.type === 'email'">
        <Button
          variant="ghost"
          size="sm"
          icon="lucide-reply"
          aria-label="Reply"
          @click="reply"
        />
        <Button
          variant="ghost"
          size="sm"
          icon="lucide-reply-all"
          aria-label="Reply all"
          @click="reply"
        />
      </template>
      <PhoneDropdown :options="moreMenu" align="end" class="shrink-0">
        <Button
          variant="ghost"
          size="sm"
          class="shrink-0"
          icon="lucide-ellipsis"
          aria-label="More actions"
        />
      </PhoneDropdown>
      <span class="shrink-0 pl-1 text-sm tabular-nums text-ink-gray-5">{{
        item.time
      }}</span>
    </div>
    <Divider v-if="item.type !== 'comment'" />
    <div
      class="px-3 [overflow-wrap:anywhere]"
      :class="item.type === 'comment' ? 'pt-0 pb-3' : 'py-3'"
    >
      <p v-if="item.subject" class="mb-2 text-base-medium text-ink-gray-9">
        {{ item.subject }}
      </p>
      <Editor
        :model-value="item.html"
        :extensions="extensions"
        :editable="false"
      >
        <template #default="{ editor }">
          <EditorContent :editor="editor" :class="richText" />
        </template>
      </Editor>
      <div v-if="item.attachments?.length" class="mt-3 flex flex-wrap gap-2">
        <Button
          v-for="file in item.attachments"
          :key="file.name"
          variant="outline"
          :size="narrow ? 'lg' : 'sm'"
          icon-left="lucide-paperclip"
          :label="`${file.name} · ${file.size}`"
        />
      </div>
    </div>
  </div>
</template>
