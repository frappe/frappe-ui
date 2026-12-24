<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import { KeyboardShortcut, useKeyboardShortcut } from 'frappe-ui'
import {
  CommandPalette,
  CommandPaletteEmpty,
  CommandPaletteFooter,
  CommandPaletteGroup,
  CommandPaletteInput,
  CommandPaletteItem,
  CommandPaletteList,
} from 'frappe-ui/experimental'
import { ROOT, SHARED_ROOT } from '../data'
import { byId, driveEmpty, markOpened, nodes, pathOf } from '../state'
import { nodeIcon, type DriveNode } from '../lib/files'
import { searchOpen, searchQuery } from '../lib/search'

const route = useRoute()
const router = useRouter()
const wide = useMediaQuery('(min-width: 640px)')

// Cmd/Ctrl+K works from inside a field; "/" only when you are not typing.
useKeyboardShortcut([
  {
    combo: 'Mod+K',
    description: 'Search',
    group: 'Files',
    allowInInput: true,
    allowInDialog: false,
    handler: () => (searchOpen.value = true),
  },
  {
    combo: '/',
    description: 'Search',
    group: 'Files',
    handler: () => (searchOpen.value = true),
  },
])

// A ?search= link opens the palette with that text in it.
watch(
  () => route.query.search,
  (v) => {
    if (typeof v !== 'string') return
    searchQuery.value = v
    searchOpen.value = true
  },
  { immediate: true },
)

const term = computed(() => searchQuery.value.trim())
const pool = computed(() =>
  driveEmpty.value ? [] : nodes.value.filter((n) => n.state === 'Active'),
)
const ALL = '__all'

function matches(folder: boolean): DriveNode[] {
  const q = term.value.toLowerCase()
  if (!q) return []
  return pool.value
    .filter(
      (n) =>
        (n.kind === 'folder') === folder && n.title.toLowerCase().includes(q),
    )
    .sort((a, b) => {
      const pa = a.title.toLowerCase().startsWith(q) ? 0 : 1
      const pb = b.title.toLowerCase().startsWith(q) ? 0 : 1
      return pa - pb || String(b.modified).localeCompare(String(a.modified))
    })
    .slice(0, folder ? 5 : 8)
}
// Recent when nothing is typed; Folders, then Files, once there is a search.
const groups = computed(() => {
  if (!term.value) {
    const recent = pool.value
      .filter((n) => n.opened)
      .sort((a, b) => String(b.opened).localeCompare(String(a.opened)))
      .slice(0, 6)
    return recent.length ? [{ label: 'Recent', items: recent }] : []
  }
  return [
    { label: 'Folders', items: matches(true) },
    { label: 'Files', items: matches(false) },
  ].filter((g) => g.items.length)
})
const hasResults = computed(() => !!term.value && groups.value.length > 0)

// The row's hint: where it lives. A phone has room for the parent only.
function where(n: DriveNode) {
  const parts: string[] = []
  let p = byId(n.parent)
  while (p && p.id !== ROOT && p.id !== SHARED_ROOT) {
    parts.unshift(p.title)
    p = byId(p.parent)
  }
  const path = [n.space === 'shared' ? 'Shared with me' : 'My files', ...parts]
  return wide.value ? path.join(' / ') : path[path.length - 1]
}

// The name with the typed text in a heavier weight.
function split(title: string) {
  const q = term.value.toLowerCase()
  const i = q ? title.toLowerCase().indexOf(q) : -1
  if (i < 0) return [title, '', '']
  return [
    title.slice(0, i),
    title.slice(i, i + q.length),
    title.slice(i + q.length),
  ]
}

function run(value: unknown) {
  const q = term.value
  if (value === ALL) {
    router.push({ path: '/', query: { q } })
    return
  }
  const n = value as DriveNode
  if (n.kind === 'link') {
    if (n.url) window.open(n.url, '_blank', 'noopener')
    return
  }
  if (n.state === 'Active') markOpened(n)
  router.push(pathOf(n))
}
</script>

<template>
  <CommandPalette
    v-model:open="searchOpen"
    v-model:query="searchQuery"
    :filterable="false"
    title="Search files"
    @select="run"
  >
    <CommandPaletteInput placeholder="Search all files" />
    <CommandPaletteList>
      <CommandPaletteGroup v-for="g in groups" :key="g.label" :label="g.label">
        <CommandPaletteItem
          v-for="n in g.items"
          :key="n.id"
          :value="n"
          :label="n.title"
        >
          <template #prefix
            ><span
              class="mr-2 size-4 shrink-0 text-ink-gray-6"
              :class="nodeIcon(n)"
              aria-hidden="true"
          /></template>
          <span class="min-w-0 flex-1 truncate"
            ><template v-for="[a, b, c] in [split(n.title)]" :key="n.id"
              >{{ a }}<span v-if="b" class="text-base-semibold">{{ b }}</span
              >{{ c }}</template
            ></span
          >
          <template #suffix
            ><span
              class="ml-2 block max-w-28 shrink-0 truncate text-sm text-ink-gray-5 sm:max-w-72"
              >{{ where(n) }}</span
            ></template
          >
        </CommandPaletteItem>
      </CommandPaletteGroup>

      <CommandPaletteGroup v-if="hasResults">
        <CommandPaletteItem
          :value="ALL"
          :label="`Search all files for ${term}`"
        >
          <template #prefix
            ><span
              class="lucide-search mr-2 size-4 shrink-0 text-ink-gray-6"
              aria-hidden="true"
          /></template>
          <span class="min-w-0 flex-1 truncate"
            >Search all files for “{{ term }}”</span
          >
        </CommandPaletteItem>
      </CommandPaletteGroup>
    </CommandPaletteList>

    <CommandPaletteEmpty>
      <div
        v-if="term"
        class="flex flex-col items-center gap-1 px-4 py-8 text-center"
      >
        <p class="text-base text-ink-gray-8">No results for “{{ term }}”</p>
        <p class="text-p-sm text-ink-gray-5">Try a different search term.</p>
      </div>
      <p v-else class="px-4 py-8 text-center text-base text-ink-gray-5">
        No recent files. Type to search.
      </p>
    </CommandPaletteEmpty>

    <CommandPaletteFooter>
      <span class="flex items-center gap-1"
        ><KeyboardShortcut combo="ArrowUp" /><KeyboardShortcut
          combo="ArrowDown"
        />
        to move</span
      >
      <span class="flex items-center gap-1"
        ><KeyboardShortcut combo="Enter" /> to open</span
      >
      <span class="flex items-center gap-1"
        ><KeyboardShortcut combo="Escape" /> to close</span
      >
    </CommandPaletteFooter>
  </CommandPalette>
</template>
