<script setup lang="ts">
import { usePhone } from '../../shell/phone'
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useEventListener } from '@vueuse/core'
import { useMediaQuery } from '@vueuse/core'
import {
  Avatar,
  Button,
  Checkbox,
  ContextMenu,
  Dropdown,
  Skeleton,
  useLongPress,
} from 'frappe-ui'
import {
  List,
  ListCell,
  ListHeader,
  ListHeaderCell,
  ListHeaderCellSort,
  ListRow,
  ListRows,
} from 'frappe-ui/list'
import FileCard from './FileCard.vue'
import StarredIcon from './StarredIcon.vue'
import {
  formatBytes,
  formatModified,
  nodeIcon,
  nodeTint,
  typeLabel,
  type DriveNode,
} from '../lib/files'
import { ME, personOf } from '../data'
import { byId, pathOf, sizeOf } from '../state'
import {
  sortBy,
  order,
  chooseSort,
  type ColumnKey,
  type SortBy,
} from '../lib/view'
import type { ParentContext } from '../lib/types'

const props = defineProps<{
  rows: DriveNode[]
  view: 'list' | 'grid'
  ctx: ParentContext
  menuFor: (n: DriveNode) => any[]
  loading?: boolean
  showLocation?: boolean
  cols: Record<ColumnKey, boolean>
}>()
const shown = computed(() => props.cols)
const selected = defineModel<string[]>('selected', { required: true })
const emit = defineEmits<{
  open: [node: DriveNode, event: MouseEvent]
  actions: [node: DriveNode]
}>()

const selecting = computed(() => selected.value.length > 0)
const isOn = (n: DriveNode) => selected.value.includes(n.id)
function toggle(n: DriveNode) {
  selected.value = isOn(n)
    ? selected.value.filter((id) => id !== n.id)
    : [...selected.value, n.id]
}
// The row's one open target. While anything is selected it toggles instead, as in Suite.
function onRow(n: DriveNode, event: MouseEvent) {
  if (selecting.value) toggle(n)
  else emit('open', n, event)
}

// ------------------------------------------------------------ grid cards (Suite's behaviour)
const checkboxOnHover = useMediaQuery('(hover: hover) and (pointer: fine)')
const CARD_CHECKBOX_SHOWS =
  'opacity-0 hover:opacity-100 group-has-[[data-card-title]:hover]/card:opacity-100 group-has-[:focus-visible]/card:opacity-100'
const cardIconClass = computed(() => {
  if (selecting.value) return 'invisible'
  if (!checkboxOnHover.value) return undefined
  return 'group-has-[[data-card-checkbox]:hover]/card:invisible group-has-[[data-card-title]:hover]/card:invisible group-has-[:focus-visible]/card:invisible'
})

let anchor: string | null = null
function select(n: DriveNode, range = false) {
  const ids = props.rows.map((r) => r.id)
  if (range && anchor && ids.includes(anchor)) {
    const [a, b] = [ids.indexOf(anchor), ids.indexOf(n.id)].sort(
      (x, y) => x - y,
    )
    selected.value = [...new Set([...selected.value, ...ids.slice(a, b + 1)])]
  } else {
    toggle(n)
    anchor = n.id
  }
}
// Press and hold a card or row to start selecting with it. One listener for the whole list: the
// pressed row is found from the event. The ⋯ button and the checkbox keep their own taps.
const root = useTemplateRef<HTMLElement>('root')
const { isPressing } = useLongPress(root, (event) => {
  const target = event.target
  if (!(target instanceof Element)) return
  if (target.closest('[aria-label^="Actions for"], [data-card-checkbox]'))
    return
  const id = target.closest('[data-node]')?.getAttribute('data-node')
  const n = id && props.rows.find((r) => r.id === id)
  if (n && !isOn(n)) select(n)
})
// The press shows on the card or row from the touch going down until it selects, lifts or turns into
// a scroll (see phoneSelect.css). `:active` is unreliable on iOS, so it is an attribute.
let pressedEl: Element | null = null
useEventListener(
  root,
  'pointerdown',
  (event: PointerEvent) => {
    const target = event.target
    pressedEl =
      event.pointerType !== 'mouse' &&
      target instanceof Element &&
      !target.closest('[aria-label^="Actions for"], [data-card-checkbox]')
        ? target.closest('[data-node]')
        : null
  },
  { passive: true },
)
watch(isPressing, (on) => {
  if (on) pressedEl?.setAttribute('data-pressed', '')
  else {
    pressedEl?.removeAttribute('data-pressed')
    pressedEl = null
  }
})
function onCardClick(event: MouseEvent, n: DriveNode) {
  if (selecting.value || event.metaKey || event.ctrlKey || event.shiftKey)
    select(n, event.shiftKey)
  else emit('open', n, event)
}
const nameLink = (n: DriveNode) =>
  n.kind === 'link'
    ? undefined
    : {
        href: `#${pathOf(n)}`,
        onClick: (e: Event) => e.preventDefault(),
        tabindex: -1,
      }
function cardMeta(n: DriveNode) {
  const date = formatModified(openedLabel.value ? n.opened : n.modified)
  return n.owner === ME.id ? date : `${personOf(n.owner).full_name} · ${date}`
}
const SKELETON_CARD_NAMES = [
  'w-3/4',
  'w-1/2',
  'w-2/3',
  'w-2/5',
  'w-4/5',
  'w-3/5',
  'w-1/2',
  'w-2/3',
  'w-3/4',
  'w-2/5',
]
const GHOST_NODE = {
  id: 'ghost',
  title: '',
  kind: 'file' as const,
  mime: null,
  favourite: false,
}

// On a phone a held touch selects, so the long-press context menu stays off, and a row's actions open a sheet, which the page draws from the same menu.
const phone = usePhone()
// Stands in for ContextMenu on a phone: renders its children and nothing else.
const Plain = (_props: object, { slots }: { slots: any }) => slots.default?.()

// One right-click menu for the whole list. ContextMenu stamps its own data-slot on whatever it
// wraps, so it can't wrap each row without breaking the list's row styling and dividers.
const ctxNode = ref<DriveNode | null>(null)
const ctxOptions = computed(() =>
  ctxNode.value ? props.menuFor(ctxNode.value) : [],
)
function onListContext(event: MouseEvent) {
  if ((event.target as HTMLElement).closest('[data-slot=list-row]')) return
  ctxNode.value = null
  event.stopPropagation()
}

const openedLabel = computed(() => props.ctx.destination === 'recent')
const NAME = 'minmax(0,1fr)'
const tracks = computed(() => {
  const t = [NAME]
  if (shown.value.access) t.push('11.5rem')
  if (shown.value.type) t.push('5rem')
  if (shown.value.owner) t.push('9rem')
  if (shown.value.size) t.push('5rem')
  if (shown.value.modified) t.push('6.5rem')
  t.push('2rem')
  return t
})
const gridColumns = computed(() => ({ base: [NAME, '2rem'], md: tracks.value }))

// frappe-ui hides the dividers around a hovered row; a selected row is the same
// kind of filled surface, so it hides its own divider and the one below it too.
const SELECTED_ROW =
  'data-[selected]:bg-surface-gray-2 sm:data-[selected]:hover:bg-surface-gray-2 ' +
  '[&[data-slot=list-row][data-selected]_[data-slot=list-divider]]:opacity-0 ' +
  '[&[data-selected]+[data-slot=list-row]_[data-slot=list-divider]]:opacity-0'

function accessOf(n: DriveNode) {
  const a = n.audience
  if (!a || (a.kind === 'people' && a.people <= 1))
    return { icon: 'lucide-lock', label: 'Only you' }
  if (a.kind === 'link')
    return { icon: 'lucide-link', label: 'Anyone with the link' }
  if (a.kind === 'public') return { icon: 'lucide-globe', label: 'Public' }
  if (a.kind === 'organization')
    return { icon: 'lucide-building-2', label: 'Example Co' }
  return { icon: 'lucide-users', label: `${a.people} people` }
}
function locationOf(n: DriveNode) {
  const parent = byId(n.parent)
  return parent
    ? parent.title
    : n.space === 'shared'
      ? 'Shared with me'
      : 'My files'
}
function sortFor(by: SortBy) {
  if (sortBy.value === by) order.value = order.value === 'asc' ? 'desc' : 'asc'
  else chooseSort(by)
}
const dir = (by: SortBy) => (sortBy.value === by ? order.value : null)
const widths = [
  'w-40',
  'w-56',
  'w-32',
  'w-48',
  'w-36',
  'w-52',
  'w-28',
  'w-44',
  'w-60',
  'w-36',
]
// Loading rows: the real row with a bar in each cell that will hold text.
const ghostRows = widths.map((w, i) => ({ id: `ghost-${i}`, w }))
</script>

<template>
  <div ref="root" class="contents">
    <!-- Loading: the same cards and rows, with bars where the content goes. The list loads through
       the real list below, so its container, header and columns are the real ones. -->
    <div
      v-if="loading && view === 'grid'"
      class="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] sm:gap-3"
      role="status"
      aria-label="Loading files"
    >
      <FileCard
        v-for="(w, i) in SKELETON_CARD_NAMES"
        :key="i"
        ghost
        :ghost-width="w"
        :node="GHOST_NODE"
      />
    </div>

    <!-- Grid: Suite's cards. Right-click opens the same menu as the actions button. -->
    <div
      v-else-if="view === 'grid'"
      class="phone-select-grid grid grid-cols-2 gap-2 sm:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] sm:gap-3"
      role="list"
    >
      <component
        :is="phone ? Plain : ContextMenu"
        v-for="n in rows"
        :key="n.id"
        v-bind="phone ? {} : { options: menuFor(n) }"
      >
        <div class="flex min-w-0" role="listitem">
          <FileCard
            :node="n"
            :meta="cardMeta(n)"
            :selected="isOn(n)"
            :icon-class="cardIconClass"
            :title-link="nameLink(n)"
            :data-node="n.id"
            @click="onCardClick($event, n)"
            @dblclick="emit('open', n, $event)"
          >
            <template v-if="showLocation" #meta>
              <span class="lucide-folder size-3 shrink-0" aria-hidden="true" />
              <span class="truncate">{{ locationOf(n) }}</span>
            </template>
            <span v-if="isOn(n)" class="sr-only">Selected</span>
            <template #actions="{ onImage }">
              <span
                v-if="selecting || (checkboxOnHover && !phone)"
                role="checkbox"
                :aria-checked="isOn(n)"
                :aria-label="`Select ${n.title}`"
                tabindex="-1"
                data-card-checkbox
                class="absolute start-3 top-3 flex size-5 cursor-pointer items-center justify-center before:absolute before:-inset-2"
                :class="[
                  !selecting && CARD_CHECKBOX_SHOWS,
                  onImage && 'drop-shadow-[0_1px_2px_rgb(0_0_0/0.4)]',
                ]"
                @click.stop="select(n, $event.shiftKey)"
              >
                <Checkbox
                  :model-value="isOn(n)"
                  tabindex="-1"
                  aria-hidden="true"
                  class="pointer-events-none [&_input]:mt-0"
                />
              </span>
              <Button
                v-if="!selecting && phone"
                class="absolute end-2 top-2"
                :class="
                  onImage &&
                  'backdrop-blur-sm [button&]:bg-black/30 [button&]:text-white [button&]:hover:bg-black/50'
                "
                icon="lucide-ellipsis"
                variant="ghost"
                :aria-label="`Actions for ${n.title}`"
                @click.stop="emit('actions', n)"
              />
              <Dropdown
                v-else-if="!selecting"
                :options="menuFor(n)"
                align="end"
              >
                <Button
                  class="absolute end-2 top-2 [button&]:transition-none [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover/card:opacity-100 [@media(hover:hover)]:group-focus-within/card:opacity-100 [@media(hover:hover)]:data-[state=open]:opacity-100"
                  :class="[
                    onImage &&
                      'backdrop-blur-sm [button&]:bg-black/30 [button&]:text-white [button&]:hover:bg-black/50',
                    isOn(n) && '[@media(hover:hover)]:opacity-100',
                  ]"
                  icon="lucide-ellipsis"
                  variant="ghost"
                  :aria-label="`Actions for ${n.title}`"
                  @click.stop
                />
              </Dropdown>
            </template>
          </FileCard>
        </div>
      </component>
    </div>

    <!-- List: frappe-ui's selectable rows. Each row stays static and one button stretches over
       it to open the file; the checkbox and the actions menu are drawn after it, so they sit on top. -->
    <component
      :is="phone ? Plain : ContextMenu"
      v-else
      v-bind="phone ? {} : { options: ctxOptions }"
    >
      <div class="contents">
        <List
          v-model:selection="selected"
          :data-selecting="(phone && selecting) || undefined"
          :selectable="!phone || selecting"
          :columns="gridColumns"
          class="phone-select -mx-3 max-sm:-mx-1 flex flex-col gap-1 list-gap-3 list-row-px-3"
          :inert="loading"
          :aria-busy="loading"
          @contextmenu.capture="onListContext"
        >
          <ListHeader>
            <ListHeaderCellSort
              :direction="dir('title')"
              @click="sortFor('title')"
              >Name</ListHeaderCellSort
            >
            <ListHeaderCell v-if="shown.access" class="max-md:hidden"
              >Access</ListHeaderCell
            >
            <ListHeaderCellSort
              v-if="shown.type"
              class="max-md:hidden"
              :direction="dir('type')"
              @click="sortFor('type')"
              >Type</ListHeaderCellSort
            >
            <ListHeaderCellSort
              v-if="shown.owner"
              class="max-md:hidden"
              :direction="dir('owner')"
              @click="sortFor('owner')"
              >Owner</ListHeaderCellSort
            >
            <ListHeaderCellSort
              v-if="shown.size"
              class="max-md:hidden"
              align="end"
              :direction="dir('size')"
              @click="sortFor('size')"
              >Size</ListHeaderCellSort
            >
            <ListHeaderCellSort
              v-if="shown.modified"
              class="max-md:hidden"
              align="end"
              :direction="dir('modified')"
              @click="sortFor('modified')"
              >{{ openedLabel ? 'Opened' : 'Modified' }}</ListHeaderCellSort
            >
            <span class="sr-only">Actions</span>
          </ListHeader>
          <ListRows
            :items="loading ? ghostRows : rows"
            row-key="id"
            v-slot="{ item: n, value }"
          >
            <ListRow v-if="loading" :value="value" class="h-10">
              <ListCell class="gap-2.5">
                <Skeleton class="size-4 shrink-0 rounded-1" />
                <Skeleton class="h-3.5 rounded-1" :class="n.w" />
              </ListCell>
              <ListCell v-if="shown.access" class="gap-1.5 max-md:hidden">
                <Skeleton class="size-4 shrink-0 rounded-1" />
                <Skeleton class="h-3.5 w-20 rounded-1" />
              </ListCell>
              <ListCell v-if="shown.type" class="max-md:hidden"
                ><Skeleton class="h-3.5 w-12 rounded-1"
              /></ListCell>
              <ListCell v-if="shown.owner" class="gap-2 max-md:hidden">
                <Skeleton class="size-5 shrink-0 rounded-full" />
                <Skeleton class="h-3.5 w-16 rounded-1" />
              </ListCell>
              <ListCell v-if="shown.size" class="justify-end max-md:hidden"
                ><Skeleton class="h-3.5 w-10 rounded-1"
              /></ListCell>
              <ListCell v-if="shown.modified" class="justify-end max-md:hidden"
                ><Skeleton class="h-3.5 w-14 rounded-1"
              /></ListCell>
              <ListCell />
            </ListRow>
            <ListRow
              v-else
              :value="value"
              :data-node="n.id"
              class="h-10"
              :class="SELECTED_ROW"
              @contextmenu.capture="ctxNode = n"
            >
              <button
                type="button"
                class="absolute inset-0 rounded-[10px]"
                :aria-label="`Open ${n.title}`"
                @click.stop="onRow(n, $event)"
              />
              <ListCell class="gap-2.5">
                <span
                  class="size-4 shrink-0"
                  :class="[nodeIcon(n), nodeTint(n)]"
                  aria-hidden="true"
                />
                <span class="min-w-0 truncate text-base text-ink-gray-8">{{
                  n.title
                }}</span>
                <StarredIcon v-if="n.favourite" class="size-3.5 shrink-0" />
                <span
                  v-if="showLocation"
                  class="hidden min-w-0 shrink-[3] truncate text-sm text-ink-gray-5 lg:inline"
                  >in {{ locationOf(n) }}</span
                >
              </ListCell>
              <ListCell
                v-if="shown.access"
                class="gap-1.5 text-base text-ink-gray-6 max-md:hidden"
              >
                <span
                  class="size-4 shrink-0 text-ink-gray-5"
                  :class="accessOf(n).icon"
                  aria-hidden="true"
                />
                <span class="truncate">{{ accessOf(n).label }}</span>
              </ListCell>
              <ListCell
                v-if="shown.type"
                class="text-base text-ink-gray-6 max-md:hidden"
                >{{ typeLabel(n) }}</ListCell
              >
              <ListCell
                v-if="shown.owner"
                class="gap-2 text-base text-ink-gray-6 max-md:hidden"
              >
                <Avatar :label="personOf(n.owner).full_name" size="xs" />
                <span class="truncate">{{
                  n.owner === ME.id ? 'Me' : personOf(n.owner).full_name
                }}</span>
              </ListCell>
              <ListCell
                v-if="shown.size"
                class="justify-end text-base tabular-nums text-ink-gray-6 max-md:hidden"
              >
                {{ n.kind === 'link' ? '' : formatBytes(sizeOf(n)) }}
              </ListCell>
              <ListCell
                v-if="shown.modified"
                class="justify-end text-base text-ink-gray-6 max-md:hidden"
              >
                {{ formatModified(openedLabel ? n.opened : n.modified) }}
              </ListCell>
              <ListCell class="relative justify-end">
                <Button
                  v-if="phone"
                  variant="ghost"
                  icon="lucide-ellipsis"
                  :aria-label="`Actions for ${n.title}`"
                  @click.stop="emit('actions', n)"
                />
                <Dropdown
                  v-else
                  :options="menuFor(n)"
                  align="end"
                  :button="{
                    variant: 'ghost',
                    icon: 'lucide-ellipsis',
                    tooltip: `Actions for ${n.title}`,
                    'aria-label': `Actions for ${n.title}`,
                  }"
                />
              </ListCell>
            </ListRow>
          </ListRows>
        </List>
      </div>
    </component>
  </div>
</template>
