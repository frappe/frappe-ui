<script setup>
import { computed } from 'vue'
import { Avatar } from 'frappe-ui'
import { CommentKit, Editor, EditorContent } from 'frappe-ui/editor'
import { eventIcon, eventText, imageOf, richText } from '../lib/tasks'

const extensions = [CommentKit]

// One row of the ruled timeline: a comment (avatar, name and time, text) or a
// system event (a small icon and one muted line). Both sit on one grid with a
// 2rem gutter, and every avatar and icon is a 1.5rem box centred in it, so the
// rule (2px wide, centred on the gutter) runs through the middle of each. The
// rule lives on the row, padding included, so it never breaks between rows.
// `position` says where it starts and ends: at the centre of the first icon and
// of the last, never above or below.
const props = defineProps({
  item: { type: Object, required: true },
  position: { type: String, default: 'middle' },
})

const isComment = computed(() => props.item.type === 'comment')
// Centre of the avatar or icon, measured from the top of the row.
//   event:   row padding 0.5rem + half the 1.5rem icon box = 1.25rem (top-5)
//   comment: row padding 0.75rem + gutter padding 0.5rem + half the 1.5rem
//            avatar = 2rem (top-8)
// An event row is 0.5rem + 1.5rem + 0.5rem = 2.5rem tall (40px between
// consecutive events); a comment row pads 0.75rem, so the gap around a comment
// box (1.5rem) stays larger than the gap between two events (1rem).
// The comment box pads 0.5rem above (`pt-2`), 0.625rem below (`pb-2.5`) and
// 0.75rem at the sides: the top reads ~16px to the capitals (1 + 8 + 2.5 above
// the line in the 1.5rem name row + 4.4 above the letters), a little more than
// the 13px at the left, which looks right; the bottom reads the same ~16px (1 +
// 10 + 5.4 below the last baseline in its 21px line). The comment avatar sits 0.5rem down, the box's own
// padding-top, because the name row is 1.5rem tall, the avatar's height, with
// the name centred in it: the name's centre is 0.5rem (padding) + 0.75rem (half
// the row) = 1.25rem below the box top, and the avatar's centre is 0.5rem +
// 0.75rem = the same.
const rule = computed(() => {
  const [top, end] = isComment.value ? ['top-8', 'h-8'] : ['top-5', 'h-5']
  return {
    first: `${top} bottom-0`,
    middle: 'top-0 bottom-0',
    last: `top-0 ${end}`,
    only: '',
  }[props.position]
})
</script>

<template>
  <li
    class="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3"
    :class="isComment ? 'items-start py-3' : 'items-center py-2'"
  >
    <span
      v-if="rule"
      class="absolute left-4 w-0.5 -translate-x-1/2 bg-surface-gray-3"
      :class="rule"
      aria-hidden="true"
    />
    <div class="relative flex justify-center" :class="isComment && 'pt-2'">
      <Avatar
        v-if="isComment"
        :image="imageOf(item.actor)"
        :label="item.actor"
        size="md"
      />
      <span v-else class="grid size-6 place-items-center bg-surface-base">
        <span
          class="size-3.5 text-ink-gray-5"
          :class="eventIcon(item)"
          aria-hidden="true"
        />
      </span>
    </div>

    <div
      v-if="isComment"
      class="min-w-0 rounded-5 border border-outline-gray-1 px-3 pb-2.5 pt-2"
    >
      <div class="flex h-6 items-center justify-between gap-3">
        <span class="text-base-medium text-ink-gray-8">{{ item.actor }}</span>
        <span class="shrink-0 text-xs text-ink-gray-5">{{ item.time }}</span>
      </div>
      <Editor
        :model-value="item.text"
        :extensions="extensions"
        :editable="false"
      >
        <template #default="{ editor }">
          <EditorContent :editor="editor" class="mt-1" :class="richText" />
        </template>
      </Editor>
    </div>

    <div
      v-else
      class="flex min-w-0 items-center gap-3 text-p-sm text-ink-gray-5"
    >
      <p class="min-w-0 flex-1">
        <span class="text-ink-gray-7">{{ item.actor }}</span>
        {{ eventText(item) }}
      </p>
      <span class="shrink-0 text-xs">{{ item.time }}</span>
    </div>
  </li>
</template>
