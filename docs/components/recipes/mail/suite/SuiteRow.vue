<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { Badge, Button, Checkbox, Popover, useLongPress } from 'frappe-ui'
import { usePhone } from '../../shell/phone'
import { ListCell, ListRow } from 'frappe-ui/list'
import StarFilled from './StarFilled.vue'
import {
  formatBytes,
  formatListTime,
  formatSnooze,
  hasAttachments,
  isDraftThread,
  isUnread,
  lastMessage,
  previewOf,
  rowName,
  threadTime,
} from './format'
import type { Attachment, Thread } from './types'

// One row of the list. It is a plain row with a stretched button under the
// content, because a row that is itself a button cannot hold the hover actions.
const props = defineProps<{
  thread: Thread
  outgoing: boolean
  selected: boolean
  active?: boolean
  folderChips: boolean
  // A phone is selecting: checkboxes show and a tap toggles instead of opening.
  selecting?: boolean
}>()

const emit = defineEmits<{
  (event: 'open'): void
  (event: 'select', value: boolean): void
  (event: 'archive'): void
  (event: 'trash'): void
  (event: 'toggle-read'): void
  (event: 'star'): void
}>()

// On a phone a row carries no checkbox until you press and hold it.
const phone = usePhone()
const opener = useTemplateRef<HTMLElement>('opener')
const { isPressing } = useLongPress(opener, () => {
  if (phone.value && !props.selected) emit('select', true)
})
function onTap() {
  if (phone.value && props.selecting) emit('select', !props.selected)
  else emit('open')
}

const unread = computed(() => isUnread(props.thread))
const isDraft = computed(() => isDraftThread(props.thread))
const name = computed(() =>
  rowName(props.thread, props.outgoing || isDraft.value),
)
const count = computed(
  () => props.thread.messages.filter((m) => !m.draft).length,
)
const time = computed(() => formatListTime(threadTime(props.thread)))
const preview = computed(() => previewOf(lastMessage(props.thread)))

const attachments = computed<Attachment[]>(() =>
  props.thread.messages.flatMap((m) => m.attachments ?? []),
)
const shown = computed(() => attachments.value.slice(0, 2))
const hidden = computed(() => attachments.value.slice(2))

const ICONS: Record<Attachment['type'], string> = {
  pdf: 'lucide-file-text',
  image: 'lucide-image',
  sheet: 'lucide-file-spreadsheet',
  doc: 'lucide-file-text',
  zip: 'lucide-file-archive',
}

// The fills fade with frappe-ui's own 150ms background transition (the list's
// row style carries it). A static row with a stretched button has no hover
// surface of its own, so it takes frappe-ui's interactive-row look: `data-interactive` brings the inset
// and hides the dividers around it, `data-state="active"` does the same for the
// open or selected row. Two fills: hover gray-1, and gray-2 for a selected row,
// whether it is the open thread or, on a phone, a checked one. On desktop a checked row shows only
// its checkbox.
const marked = computed(() => props.active || (phone.value && props.selected))
// A touch on the row shows the hover fill and sinks the row to 98%, from the touch going down until
// the hold turns into selecting, the finger lifts or a scroll starts. A marked row keeps gray-2.
const pressed = computed(() => phone.value && isPressing.value)
const rowBg = computed(() =>
  marked.value
    ? 'bg-surface-gray-2'
    : pressed.value
      ? 'bg-surface-gray-1'
      : 'sm:hover:bg-surface-gray-1',
)
const overlayBg = computed(() =>
  marked.value ? 'bg-surface-gray-2' : 'bg-surface-gray-1',
)
</script>

<template>
  <ListRow
    :value="thread.id"
    data-interactive
    :data-state="marked ? 'active' : 'inactive'"
    class="group/row relative mb-1 cursor-pointer select-none rounded-[10px] [&>[data-slot=list-divider]]:-top-0.5 [&>[data-slot=list-divider]]:ml-[30px]"
    :class="[
      rowBg,
      'transition-[background-color,transform] ease-out motion-reduce:transform-none',
      pressed ? 'scale-[0.98] duration-100' : 'duration-150',
    ]"
  >
    <ListCell>
      <button
        ref="opener"
        type="button"
        class="absolute inset-0 select-none rounded-[10px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-outline-gray-4"
        :aria-label="`Open ${thread.subject}`"
        @click="onTap"
      />

      <div
        class="pointer-events-none relative flex w-full min-w-0 items-start gap-4 py-2"
      >
        <!-- Centred on the sender line (19px) so it sits at the same x as the toolbar's select-all.
             On a phone it has no width until a press starts selecting; then the column grows over
             160ms and the checkbox eases in from 8px left, and every row does the same together.
             Leaving takes 120ms. Reduced motion skips it. -->
        <div
          :inert="phone && !selecting"
          :aria-hidden="phone && !selecting ? true : undefined"
          class="pointer-events-auto relative flex h-[19px] shrink-0 items-center after:absolute after:-inset-2 after:content-['']"
          :class="
            phone
              ? [
                  'transition-[width,margin,opacity,transform] ease-out motion-reduce:transition-none',
                  selecting
                    ? 'w-3.5 duration-[160ms]'
                    : '-me-4 w-0 -translate-x-2 opacity-0 duration-[120ms]',
                ]
              : 'w-3.5'
          "
        >
          <Checkbox
            :model-value="selected"
            :aria-label="`Select ${thread.subject}`"
            @update:model-value="(v: boolean | 1 | 0) => emit('select', !!v)"
          />
        </div>

        <div class="flex min-w-0 flex-1 flex-col gap-0.5">
          <div class="flex h-[19px] min-w-0 shrink-0 items-center gap-1.5">
            <span
              v-if="unread"
              class="size-2 shrink-0 rounded-full bg-surface-blue-7"
              aria-label="Unread"
            />
            <span
              class="truncate"
              :class="
                unread
                  ? 'text-base-semibold text-ink-gray-9'
                  : 'text-base text-ink-gray-8'
              "
            >
              {{ name }}
            </span>
            <span v-if="count > 1" class="shrink-0 text-xs text-ink-gray-5">{{
              count
            }}</span>
            <Badge
              v-if="isDraft"
              theme="red"
              size="sm"
              label="Draft"
              class="shrink-0"
            />
            <Badge
              v-if="thread.snoozedUntil"
              theme="amber"
              size="sm"
              :label="formatSnooze(thread.snoozedUntil)"
              class="shrink-0"
            >
              <template #prefix
                ><span class="lucide-alarm-clock size-3" aria-hidden="true"
              /></template>
            </Badge>
            <StarFilled
              v-if="thread.starred"
              class="size-3.5"
              aria-label="Starred"
              role="img"
            />
          </div>
          <div
            class="truncate text-sm"
            :class="
              unread ? 'font-semibold text-ink-gray-9' : 'text-ink-gray-8'
            "
          >
            {{ thread.subject }}
          </div>
          <div class="truncate text-sm text-ink-gray-5">{{ preview }}</div>

          <div
            v-if="attachments.length || (folderChips && thread.folders.length)"
            class="mt-1.5 flex min-w-0 items-center gap-1.5"
          >
            <Badge
              v-for="file in shown"
              :key="file.name"
              size="lg"
              variant="outline"
              theme="gray"
              class="min-w-0 max-w-48 gap-1.5 [span&]:h-7 [span&]:px-2.5 [span&]:text-xs [span&]:text-ink-gray-7"
            >
              <template #prefix>
                <span
                  :class="ICONS[file.type]"
                  class="size-3.5 shrink-0 text-ink-gray-5"
                  aria-hidden="true"
                />
              </template>
              <span class="truncate">{{ file.name }}</span>
            </Badge>
            <Popover v-if="hidden.length" side="bottom" align="start">
              <template #trigger>
                <button
                  type="button"
                  class="group pointer-events-auto relative flex shrink-0 rounded-full"
                  :aria-label="`${hidden.length} more attachments`"
                >
                  <Badge
                    size="lg"
                    variant="outline"
                    theme="gray"
                    class="transition-colors [span&]:h-7 [span&]:px-2.5 [span&]:text-xs [span&]:text-ink-gray-7 [span&]:group-hover:bg-surface-gray-2"
                    :label="`+${hidden.length}`"
                  />
                </button>
              </template>
              <div
                class="w-64 space-y-1 rounded-5 border border-outline-gray-1 bg-surface-base p-2"
              >
                <div
                  v-for="file in hidden"
                  :key="file.name"
                  class="flex items-center gap-2 rounded-4 px-2 py-1.5 text-sm text-ink-gray-8"
                >
                  <span
                    :class="ICONS[file.type]"
                    class="size-4 shrink-0 text-ink-gray-5"
                    aria-hidden="true"
                  />
                  <span class="min-w-0 flex-1 truncate">{{ file.name }}</span>
                  <span class="shrink-0 text-xs text-ink-gray-5">{{
                    formatBytes(file.size)
                  }}</span>
                </div>
              </div>
            </Popover>
            <template v-if="folderChips">
              <Badge
                v-for="folder in thread.folders"
                :key="folder"
                theme="gray"
                size="lg"
                variant="subtle"
                :label="folder"
                class="shrink-0"
                :class="marked && '[span&]:bg-surface-gray-3'"
              />
            </template>
          </div>
        </div>

        <!-- A fixed-width trailing slot, so every date lines up. -->
        <div class="w-20 shrink-0 pt-0.5 text-right text-xs text-ink-gray-5">
          {{ time }}
        </div>
      </div>

      <!-- Hover actions replace the date. They stay while a control inside has focus. -->
      <div
        class="absolute right-3 top-1.5 hidden items-center gap-0.5 rounded-5 transition-colors group-hover/row:flex group-focus-within/row:flex"
        :class="overlayBg"
      >
        <Button
          variant="ghost"
          :icon="unread ? 'lucide-mail-open' : 'lucide-mail'"
          :label="unread ? 'Mark as read' : 'Mark as unread'"
          :tooltip="unread ? 'Mark as Read' : 'Mark as Unread'"
          @click="emit('toggle-read')"
        />
        <Button
          variant="ghost"
          icon="lucide-archive"
          label="Archive"
          tooltip="Archive"
          @click="emit('archive')"
        />
        <Button
          variant="ghost"
          icon="lucide-trash-2"
          label="Move to Trash"
          tooltip="Move to Trash"
          @click="emit('trash')"
        />
        <Button
          variant="ghost"
          :label="thread.starred ? 'Unstar' : 'Star'"
          :tooltip="thread.starred ? 'Unstar' : 'Star'"
          @click="emit('star')"
        >
          <template #icon>
            <StarFilled v-if="thread.starred" class="size-4" />
            <span v-else class="lucide-star size-4" aria-hidden="true" />
          </template>
        </Button>
      </div>
    </ListCell>
  </ListRow>
</template>
