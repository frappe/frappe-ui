<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { Avatar, Badge, Button, Divider, Tooltip, toast } from 'frappe-ui'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import { CommentKit, Editor, EditorContent } from 'frappe-ui/editor'
import { useMediaQuery } from '@vueuse/core'
import {
  eventParts,
  imageOf,
  richText,
  segmentActivity,
  ui,
} from '../lib/tickets'

// The conversation as Helpdesk draws it: a 2rem gutter with a connector line,
// a 28px avatar carrying a small channel badge (mail for an email, a speech
// bubble for an internal comment) and a dot for each log line. Emails and
// comments are outlined cards with a header, a divider and the body; logs are
// one line with the time pushed to the right. A run of 3 or more logs folds
// into one "Show N changes" row. `filter` is the Activity / Emails / Comments tab.
const props = defineProps({
  ticket: { type: Object, required: true },
  filter: { type: String, default: 'all' },
})
const extensions = [CommentKit]

const entries = computed(() =>
  props.ticket.conversation.filter(
    (e) => props.filter === 'all' || e.type === props.filter,
  ),
)
const expanded = reactive({})
const rows = computed(() => {
  const out = []
  const segments =
    props.filter === 'all'
      ? segmentActivity(entries.value)
      : entries.value.map((item) => ({ kind: 'item', key: item.id, item }))
  for (const segment of segments) {
    if (segment.kind === 'item') {
      out.push({ key: segment.key, item: segment.item })
      continue
    }
    out.push({ key: segment.key, fold: segment })
    if (expanded[segment.key])
      segment.items.forEach((item) => out.push({ key: item.id, item }))
  }
  return out
})

const isCard = (item) => item.type === 'email' || item.type === 'comment'
const whoOf = (item) => (item.type === 'email' ? item.from : item.actor)
// "to support@fernwood.io", or "to support@fernwood.io, +1" when others were
// copied; the tooltip then names everyone.
const toLine = (item) =>
  `to ${item.to}${item.cc?.length ? `, +${item.cc.length}` : ''}`
const recipients = (item) => [item.to, ...(item.cc ?? [])].join(', ')
// The connector starts at the first avatar or dot and ends at the last one.
function rule(i) {
  const n = rows.value.length
  const row = rows.value[i]
  const card = row.item && isCard(row.item)
  const top = card ? 'top-6' : 'top-5'
  const end = card ? 'h-6' : 'h-5'
  if (n === 1) return ''
  if (i === 0) return `${top} bottom-0`
  return i === n - 1 ? `top-0 ${end}` : 'top-0 bottom-0'
}

function reply() {
  ui.focus++
}
// On a phone Reply and Reply all live in the menu: the card header keeps one
// 40px action.
const narrow = useMediaQuery('(max-width: 639px)')
const menuOf = (item) => [
  ...(narrow.value && item.type === 'email'
    ? [
        { label: 'Reply', icon: 'lucide-reply', onClick: reply },
        { label: 'Reply all', icon: 'lucide-reply-all', onClick: reply },
      ]
    : []),
  ...moreMenu,
]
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

const end = ref(null)
const scrollToEnd = async () => {
  await nextTick()
  end.value?.scrollIntoView({ block: 'end' })
}
watch(() => [props.ticket.id, props.ticket.conversation.length], scrollToEnd, {
  immediate: true,
  flush: 'post',
})
</script>

<template>
  <section>
    <p
      v-if="!entries.length && filter !== 'all'"
      class="mb-4 text-p-base text-ink-gray-5"
    >
      {{ filter === 'email' ? 'No emails yet.' : 'No comments yet.' }}
    </p>
    <ul class="isolate">
      <template v-for="(row, i) in rows" :key="row.key">
        <li
          class="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 max-sm:grid-cols-1"
          :class="
            row.item && isCard(row.item)
              ? 'items-start py-3'
              : 'items-center py-2'
          "
        >
          <span
            v-if="rule(i)"
            class="absolute left-4 w-px -translate-x-1/2 bg-surface-gray-3 max-sm:hidden"
            :class="rule(i)"
            aria-hidden="true"
          />

          <!-- Email or internal comment. The gutter cell copies the card
               header's box (1px border, then 40px), so the avatar's centre
               lands on the name line's centre. -->
          <template v-if="row.item && isCard(row.item)">
            <div
              class="relative mt-px flex h-10 items-center justify-center max-sm:hidden"
            >
              <!-- The channel badge copies Helpdesk's DotIcon: frappe-ui's Avatar
                   indicator is dot-sized, too small for a legible icon. -->
              <span class="relative inline-block">
                <Avatar
                  :image="imageOf(whoOf(row.item))"
                  :label="whoOf(row.item)"
                  size="xl"
                />
                <span
                  class="absolute -bottom-0.5 -end-1.5 flex size-4.5 items-center justify-center rounded-full bg-surface-base text-ink-gray-5"
                >
                  <span
                    class="size-3"
                    :class="
                      row.item.type === 'email'
                        ? 'lucide-mail'
                        : 'lucide-message-circle'
                    "
                    aria-hidden="true"
                  />
                </span>
              </span>
            </div>
            <div
              class="min-w-0 overflow-hidden rounded-5 border"
              :class="
                row.item.type === 'comment'
                  ? 'border-transparent bg-surface-gray-1'
                  : 'border-outline-gray-2 bg-surface-base'
              "
            >
              <!-- Phone: avatar before the name, the time under it, one menu. -->
              <div v-if="narrow" class="flex items-start gap-2 py-2 pl-3 pr-1">
                <Avatar
                  :image="imageOf(whoOf(row.item))"
                  :label="whoOf(row.item)"
                  size="xs"
                  class="mt-0.5 shrink-0"
                />
                <div class="min-w-0 flex-1">
                  <div
                    class="flex flex-wrap items-center gap-x-2 text-base-medium text-ink-gray-8"
                  >
                    <span class="min-w-0 break-words">{{
                      whoOf(row.item)
                    }}</span>
                    <Badge
                      v-if="row.item.type === 'comment'"
                      theme="gray"
                      variant="subtle"
                      label="Internal"
                    >
                      <template #prefix>
                        <span class="lucide-lock size-3" aria-hidden="true" />
                      </template>
                    </Badge>
                  </div>
                  <!-- The address truncates; the time never does. -->
                  <div
                    class="flex min-w-0 items-center gap-1 text-sm text-ink-gray-5"
                  >
                    <template v-if="row.item.type === 'email'">
                      <Tooltip :text="recipients(row.item)">
                        <span class="min-w-0 truncate">{{
                          toLine(row.item)
                        }}</span>
                      </Tooltip>
                      <span class="shrink-0" aria-hidden="true">·</span>
                    </template>
                    <span class="shrink-0 tabular-nums">{{
                      row.item.time
                    }}</span>
                  </div>
                </div>
                <PhoneDropdown :options="menuOf(row.item)" align="end">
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
                <template v-if="row.item.type === 'email'">
                  <Tooltip :text="row.item.email">
                    <span
                      class="max-w-xs shrink-0 truncate text-base-medium text-ink-gray-8"
                    >
                      {{ row.item.from }}
                    </span>
                  </Tooltip>
                  <Tooltip :text="recipients(row.item)">
                    <span class="min-w-0 truncate text-base text-ink-gray-5">{{
                      toLine(row.item)
                    }}</span>
                  </Tooltip>
                </template>
                <template v-else>
                  <span
                    class="min-w-0 truncate text-base-medium text-ink-gray-8"
                  >
                    {{ row.item.actor }}
                  </span>
                  <Badge
                    class="shrink-0"
                    theme="gray"
                    variant="subtle"
                    label="Internal"
                  >
                    <template #prefix>
                      <span class="lucide-lock size-3" aria-hidden="true" />
                    </template>
                  </Badge>
                </template>
                <span class="flex-1" />
                <template v-if="row.item.type === 'email'">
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
                <span
                  class="shrink-0 pl-1 text-sm tabular-nums text-ink-gray-5"
                  >{{ row.item.time }}</span
                >
              </div>
              <Divider v-if="row.item.type !== 'comment'" />
              <div
                class="px-3 [overflow-wrap:anywhere]"
                :class="row.item.type === 'comment' ? 'pt-0 pb-3' : 'py-3'"
              >
                <Editor
                  :model-value="row.item.html"
                  :extensions="extensions"
                  :editable="false"
                >
                  <template #default="{ editor }">
                    <EditorContent :editor="editor" :class="richText" />
                  </template>
                </Editor>
                <div
                  v-if="row.item.attachments?.length"
                  class="mt-3 flex flex-wrap gap-2"
                >
                  <Button
                    v-for="file in row.item.attachments"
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

          <!-- A log line -->
          <template v-else-if="row.item">
            <div class="relative flex justify-center max-sm:hidden">
              <span class="grid size-6 place-items-center bg-surface-base">
                <span
                  class="size-1.5 rounded-full bg-surface-gray-4"
                  aria-hidden="true"
                />
              </span>
            </div>
            <div
              class="flex min-w-0 items-center gap-3 pr-3 text-base text-ink-gray-5 max-sm:items-start max-sm:gap-2 max-sm:px-1"
            >
              <span
                class="mt-2 size-1.5 shrink-0 rounded-full bg-surface-gray-4 sm:hidden"
                aria-hidden="true"
              />
              <template v-for="p in [eventParts(row.item)]" :key="row.key">
                <span
                  class="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-1 break-words"
                >
                  <span
                    v-if="row.item.actor"
                    class="text-base-medium text-ink-gray-8"
                    >{{ row.item.actor }}</span
                  >
                  <span>{{ p.verb }}</span>
                  <template v-if="p.change">
                    <Badge :label="p.from" variant="subtle" />
                    <span>to</span>
                    <Badge :label="p.to" variant="subtle" />
                  </template>
                  <span v-else-if="p.to" class="text-ink-gray-8">{{
                    p.to
                  }}</span>
                  <span v-if="p.tail">{{ p.tail }}</span>
                </span>
              </template>
              <span class="shrink-0 text-sm tabular-nums text-ink-gray-5">{{
                row.item.time
              }}</span>
            </div>
          </template>

          <!-- A folded run of logs -->
          <template v-else>
            <div class="relative flex justify-center max-sm:hidden">
              <span class="grid size-6 place-items-center bg-surface-base">
                <span
                  class="lucide-ellipsis size-3.5 text-ink-gray-5"
                  aria-hidden="true"
                />
              </span>
            </div>
            <div>
              <Button
                variant="ghost"
                :size="narrow ? 'lg' : 'sm'"
                class="-ml-2 text-ink-gray-6"
                :aria-expanded="Boolean(expanded[row.fold.key])"
                :label="`${expanded[row.fold.key] ? 'Hide' : 'Show'} ${row.fold.items.length} changes`"
                @click="expanded[row.fold.key] = !expanded[row.fold.key]"
              />
            </div>
          </template>
        </li>
      </template>
      <li ref="end" class="h-0" aria-hidden="true" />
    </ul>
  </section>
</template>
