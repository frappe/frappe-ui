<script setup>
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { Avatar, Badge, Button } from 'frappe-ui'
import { useMediaQuery } from '@vueuse/core'
import { eventParts, imageOf, segmentActivity } from '../lib/deals'
import DealTimelineCard from './DealTimelineCard.vue'

// The history as Helpdesk draws it: a 2rem gutter with a connector line, a 28px
// avatar carrying a small channel badge (mail for an email, a speech bubble for
// a team comment) and a dot for each log line. Emails and comments are outlined
// cards with a header, a divider and the body; logs are one line with the time
// pushed to the right. A run of 3 or more logs folds into one "Show N changes"
// row. `filter` is the Activity / Emails / Comments tab.
const props = defineProps({
  deal: { type: Object, required: true },
  filter: { type: String, default: 'all' },
})

const entries = computed(() =>
  props.deal.timeline.filter(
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
// Notes and tasks mark the gutter with an icon; every other log keeps the dot.
const markerOf = { note: 'lucide-file-text', task: 'lucide-square-check' }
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

// On a phone the fold button grows to 40px.
const narrow = useMediaQuery('(max-width: 639px)')

const end = ref(null)
const scrollToEnd = async () => {
  await nextTick()
  end.value?.scrollIntoView({ block: 'end' })
}
watch(() => [props.deal.id, props.deal.timeline.length], scrollToEnd, {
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

          <!-- Email or team comment. The gutter cell copies the card header's
               box (1px border, then 40px), so the avatar's centre lands on the
               name line's centre. -->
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
            <DealTimelineCard :item="row.item" />
          </template>

          <!-- A log line -->
          <template v-else-if="row.item">
            <div class="relative flex justify-center max-sm:hidden">
              <span class="grid size-6 place-items-center bg-surface-base">
                <span
                  v-if="markerOf[row.item.type]"
                  class="size-4 text-ink-gray-5"
                  :class="markerOf[row.item.type]"
                  aria-hidden="true"
                />
                <span
                  v-else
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
