<script setup lang="ts">
import { computed, ref } from 'vue'
import { Alert, Button, Progress, Tooltip } from 'frappe-ui'
import {
  uploads,
  trackerOpen,
  cancelUpload,
  cancelAll,
  retryUpload,
  dismissUpload,
  closeTracker,
  pathOf,
  type UploadEntry,
} from '../state'
import { formatBytes, nodeIcon, nodeTint } from '../lib/files'

const collapsed = ref(false)
const entries = computed(() => uploads.value)
const count = (state: string) =>
  entries.value.filter((e) => e.state === state).length
const active = computed(() => count('waiting') + count('uploading'))
const busy = computed(() => active.value > 0)
const failed = computed(() => count('failed'))
const done = computed(() => count('done'))
const visible = computed(() => trackerOpen.value && entries.value.length > 0)

const total = computed(() =>
  entries.value
    .filter((e) => e.state !== 'skipped' && e.state !== 'cancelled')
    .reduce((s, e) => s + e.size, 0),
)
const sent = computed(() =>
  entries.value
    .filter((e) => e.state !== 'skipped' && e.state !== 'cancelled')
    .reduce((s, e) => s + e.sent, 0),
)
const overall = computed(() =>
  total.value ? Math.round((sent.value / total.value) * 100) : 0,
)

const heading = computed(() => {
  if (busy.value)
    return active.value === 1
      ? 'Uploading 1 file'
      : `Uploading ${active.value} files`
  if (failed.value)
    return failed.value === 1
      ? '1 upload failed'
      : `${failed.value} uploads failed`
  if (done.value)
    return done.value === 1 ? '1 file uploaded' : `${done.value} files uploaded`
  return 'Uploads'
})
const subline = computed(() => {
  if (busy.value) {
    const left = Math.max(
      1,
      Math.round(((total.value - sent.value) / (1024 * 1024)) * 2),
    )
    return `${formatBytes(sent.value)} of ${formatBytes(total.value)} · ${left < 60 ? 'Less than a minute left' : `About ${Math.round(left / 60)} minutes left`}`
  }
  return failed.value && done.value ? `${done.value} uploaded` : ''
})

function status(e: UploadEntry) {
  switch (e.state) {
    case 'waiting':
      return 'Waiting'
    case 'uploading':
      return `${formatBytes(e.sent)} of ${formatBytes(e.size)}`
    case 'done':
      return 'Uploaded'
    case 'cancelled':
      return 'Cancelled'
    case 'skipped':
      return 'Skipped'
    default:
      return e.error ?? 'The upload failed.'
  }
}
const iconOf = (e: UploadEntry) => {
  const n = { kind: 'file' as const, title: e.title, mime: e.mime }
  return [nodeIcon(n), nodeTint(n)]
}
const canCancel = (e: UploadEntry) =>
  e.state === 'waiting' || e.state === 'uploading'
const canRetry = (e: UploadEntry) =>
  (e.state === 'failed' && e.size <= 100 * 1024 * 1024) ||
  e.state === 'cancelled'
const dismissible = (e: UploadEntry) => !canCancel(e)
</script>

<template>
  <section
    v-if="visible"
    data-slot="upload-tracker"
    aria-label="Uploads"
    class="fixed inset-x-2 bottom-20 z-20 flex max-h-96 flex-col overflow-hidden rounded-6 bg-surface-elevation-2 shadow-xl sm:inset-x-auto sm:bottom-4 sm:right-4 sm:w-96"
  >
    <header
      class="flex min-h-12 shrink-0 flex-wrap items-center gap-x-2 px-4 py-2"
      :class="{ 'border-b border-outline-gray-1': !collapsed }"
    >
      <div class="min-w-0 flex-1">
        <h2 class="truncate text-base-semibold text-ink-gray-8">
          {{ heading }}
        </h2>
        <p v-if="subline" class="mt-0.5 truncate text-sm text-ink-gray-5">
          {{ subline }}
        </p>
      </div>
      <Button
        v-if="!collapsed && active > 1"
        variant="ghost"
        label="Cancel all"
        @click="cancelAll()"
      />
      <Button
        variant="ghost"
        :icon="collapsed ? 'lucide-chevron-up' : 'lucide-chevron-down'"
        :aria-label="collapsed ? 'Expand uploads' : 'Collapse uploads'"
        :tooltip="collapsed ? 'Expand uploads' : 'Collapse uploads'"
        @click="collapsed = !collapsed"
      />
      <Button
        v-if="!busy"
        variant="ghost"
        icon="lucide-x"
        aria-label="Close uploads"
        @click="closeTracker()"
      />
      <Progress
        v-if="busy && (entries.length > 1 || collapsed)"
        :value="overall"
        size="sm"
        class="mt-2 basis-full"
        aria-label="Upload progress"
      />
    </header>
    <ul
      v-if="!collapsed"
      class="min-h-0 flex-1 divide-y divide-outline-gray-1 overflow-y-auto"
    >
      <li
        v-for="entry in entries"
        :key="entry.id"
        :data-state="entry.state"
        class="mx-4 flex min-h-16 gap-3 pb-2 pt-[7px] first:pt-2"
      >
        <span class="flex h-5 shrink-0 items-center" aria-hidden="true">
          <span
            v-if="entry.state === 'done'"
            class="flex size-4 items-center justify-center rounded-full bg-surface-green-7"
          >
            <span class="lucide-check size-3 text-ink-white" />
          </span>
          <span v-else class="size-4" :class="iconOf(entry)" />
        </span>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-3">
            <div class="min-w-0 flex-1">
              <Tooltip :text="entry.title">
                <RouterLink
                  v-if="entry.state === 'done' && entry.node"
                  :to="
                    pathOf({ id: entry.node, title: entry.title, kind: 'file' })
                  "
                  class="block truncate text-base leading-5 text-ink-gray-8 hover:underline"
                  >{{ entry.title }}</RouterLink
                >
                <p v-else class="truncate text-base leading-5 text-ink-gray-8">
                  {{ entry.title }}
                </p>
              </Tooltip>
              <p
                class="text-sm leading-4"
                :class="[
                  entry.state === 'failed'
                    ? 'line-clamp-2 text-ink-red-7'
                    : 'truncate text-ink-gray-5',
                ]"
              >
                {{ status(entry) }}
              </p>
            </div>
            <Button
              v-if="canRetry(entry)"
              label="Retry"
              @click="retryUpload(entry.id)"
            />
            <Button
              v-if="canCancel(entry)"
              variant="ghost"
              icon="lucide-x"
              :aria-label="`Cancel upload of ${entry.title}`"
              @click="cancelUpload(entry.id)"
            />
            <Button
              v-else-if="dismissible(entry)"
              variant="ghost"
              icon="lucide-x"
              :aria-label="`Remove ${entry.title}`"
              @click="dismissUpload(entry.id)"
            />
          </div>
          <div
            v-if="entry.state === 'uploading' || entry.state === 'waiting'"
            class="mt-2 flex h-1 items-center"
          >
            <Progress
              :value="
                entry.size ? Math.round((entry.sent / entry.size) * 100) : 0
              "
              size="sm"
            />
          </div>
        </div>
      </li>
    </ul>
  </section>
</template>
