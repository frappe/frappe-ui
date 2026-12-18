<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMediaQuery, useEventListener } from '@vueuse/core'
import {
  Alert,
  Breadcrumbs,
  Button,
  Dropdown,
  MultiSelect,
  PageHeader,
  PageHeaderMobile,
  dialog,
  toast,
  useKeyboardShortcut,
} from 'frappe-ui'
import { openSearch } from '../lib/search'
import { useRecipeState } from '../../shell/recipeState'
import PhoneOptionSheet from '../../shell/PhoneOptionSheet.vue'
import { usePhone } from '../../shell/phone'
import FilesListing from '../components/FilesListing.vue'
import SelectionBar from '../components/SelectionBar.vue'
import ViewSettings from '../components/ViewSettings.vue'
import PageState from '../components/PageState.vue'
import EmptyIllustration from '../components/EmptyIllustration.vue'
import CreateNodeDialog from '../components/CreateNodeDialog.vue'
import RenameDialog from '../components/RenameDialog.vue'
import NodeInfoDialog from '../components/NodeInfoDialog.vue'
import FolderPicker from '../components/FolderPicker.vue'
import BatchOutcome from '../components/BatchOutcome.vue'
import ShareDialog from '../components/ShareDialog.vue'
import { manyNodes, ROOT, SHARED_ROOT } from '../data'
import {
  byId,
  childrenOf,
  copy,
  driveEmpty,
  markOpened,
  move,
  nodes,
  parentIsActive,
  pathOf,
  purge,
  emptyTrash,
  restore,
  shortcutsOpen,
  star,
  startUploads,
  trailOf,
  trash,
  type BatchResult,
} from '../state'
import { fileType, type DriveNode } from '../lib/files'
import { can, rowMenu, type Handlers } from '../lib/menu'
import {
  columns,
  order,
  sortBy,
  sortNodes,
  TYPE_FILTERS,
  viewMode,
  type ColumnKey,
  type SortBy,
  type ViewMode,
} from '../lib/view'
import type { Destination } from '../lib/types'

const props = defineProps<{ destination: Destination; folderId?: string }>()
const route = useRoute()
const router = useRouter()
const isDesktop = useMediaQuery('(min-width: 768px)')
const phone = usePhone()

// ------------------------------------------------------------ demo states
const demo = useRecipeState('State', [
  'Default',
  'First use',
  'No results',
  'Loading',
  'Error',
  'Long text',
  'Many items',
  'Limited permissions',
])

const dest = computed<Destination>(() => {
  if (
    props.destination === 'personal' &&
    (demo.value === 'Long text' || demo.value === 'Limited permissions')
  )
    return 'folder'
  return props.destination
})
const folderId = computed(() => {
  if (props.destination === 'personal') {
    if (demo.value === 'Long text') return 'ops5'
    if (demo.value === 'Limited permissions') return 'brand'
  }
  return props.folderId
})
const folder = computed(() => (folderId.value ? byId(folderId.value) : null))
const inTrash = computed(
  () => dest.value === 'trash' || folder.value?.state === 'Trashed',
)
const manyOn = computed(() => demo.value === 'Many items')
const visible = (n: DriveNode) => !n.id.startsWith('gen-') || manyOn.value

watch(
  manyOn,
  (on) => {
    if (on && !nodes.value.some((n) => n.id === 'gen-0'))
      nodes.value.push(...manyNodes())
  },
  { immediate: true },
)
watchEffect(() => {
  driveEmpty.value = demo.value === 'First use'
})
// ?state=first-use or ?state=loading opens the page straight into that demo state.
watch(
  () => route.query.state,
  (v) => {
    if (v === 'first-use') demo.value = 'First use'
    else if (v === 'loading') demo.value = 'Loading'
  },
  { immediate: true },
)
onBeforeUnmount(() => {
  driveEmpty.value = false
})

// ------------------------------------------------------------ search, filter, window
// The search text lives in the address (?q=), set from the palette's "Search all files" item.
const term = computed(() =>
  typeof route.query.q === 'string' ? route.query.q : '',
)
const typeFilter = ref<(string | number)[]>([])
const limit = ref(50)
const selected = ref<string[]>([])
// The No results state is shown in the palette: it opens on a search that finds nothing.
watch(
  demo,
  (v) => {
    if (v === 'No results') openSearch('invoices 2019')
  },
  { immediate: true },
)
watch(
  [() => props.destination, () => props.folderId, demo, term, typeFilter],
  () => {
    limit.value = 50
    selected.value = []
  },
)
watch([() => props.destination, () => props.folderId], () => {
  typeFilter.value = []
})
const searching = computed(() => term.value.trim().length > 0)
const ctx = computed(() => ({
  destination: dest.value,
  searching: searching.value,
}))

const baseRows = computed<DriveNode[]>(() => {
  if (demo.value === 'First use') return []
  const all = nodes.value.filter(visible)
  if (searching.value) {
    const q = term.value.trim().toLowerCase()
    return all.filter(
      (n) =>
        n.state === (inTrash.value ? 'Trashed' : 'Active') &&
        n.title.toLowerCase().includes(q),
    )
  }
  switch (dest.value) {
    case 'personal':
      return all.filter((n) => n.parent === ROOT && n.state === 'Active')
    case 'shared':
      return all.filter((n) => n.parent === SHARED_ROOT && n.state === 'Active')
    case 'recent':
      return all.filter((n) => n.opened && n.state === 'Active')
    case 'starred':
      return all.filter((n) => n.favourite && n.state === 'Active')
    case 'trash':
      return all.filter((n) => n.state === 'Trashed' && n.trashRoot)
    default:
      return folder.value
        ? childrenOf(folder.value.id).filter(
            (n) => n.state === folder.value!.state,
          )
        : []
  }
})
const filtered = computed(() => {
  if (!typeFilter.value.length) return baseRows.value
  return baseRows.value.filter((n) => typeFilter.value.includes(fileType(n)))
})
// Only the places you can arrange (My files and folders) take the sort choice, as in Suite.
const arrangeable = computed(
  () =>
    (dest.value === 'personal' || dest.value === 'folder') && !searching.value,
)
const sorted = computed(() => {
  if (searching.value || dest.value === 'starred')
    return sortNodes(filtered.value, 'modified', 'desc')
  if (dest.value === 'recent')
    return [...filtered.value].sort((a, b) =>
      String(b.opened).localeCompare(String(a.opened)),
    )
  if (!arrangeable.value) return sortNodes(filtered.value, 'title', 'asc')
  return sortNodes(filtered.value, sortBy.value, order.value)
})
const rows = computed(() => sorted.value.slice(0, limit.value))
const more = computed(() => sorted.value.length > limit.value)

const selectedNodes = computed(
  () => selected.value.map((id) => byId(id)).filter(Boolean) as DriveNode[],
)
const selecting = computed(() => selectedNodes.value.length > 0)

// ------------------------------------------------------------ chrome
const loading = computed(() => demo.value === 'Loading')

// View, sort and order live in the address (?view=grid) and win over the saved choice; phones
// start in the grid. Picking one writes both the saved choice and the address.
const queryView = computed<ViewMode | null>(() =>
  route.query.view === 'grid' || route.query.view === 'list'
    ? route.query.view
    : null,
)
const view = computed<ViewMode>(
  () =>
    queryView.value ?? (!isDesktop.value ? 'grid' : (viewMode.value ?? 'list')),
)
const SORT_KEYS = ['title', 'modified', 'owner', 'type', 'size']
watch(
  () => [route.query.view, route.query.sort, route.query.dir],
  () => {
    if (queryView.value) viewMode.value = queryView.value
    if (
      typeof route.query.sort === 'string' &&
      SORT_KEYS.includes(route.query.sort)
    )
      sortBy.value = route.query.sort as SortBy
    if (route.query.dir === 'asc' || route.query.dir === 'desc')
      order.value = route.query.dir
  },
  { immediate: true },
)
function writeQuery() {
  router.replace({
    query: {
      ...route.query,
      view: view.value,
      sort: sortBy.value,
      dir: order.value,
    },
  })
}
function setView(v: ViewMode) {
  viewMode.value = v
  router.replace({
    query: { ...route.query, view: v, sort: sortBy.value, dir: order.value },
  })
}
watch([sortBy, order], () => {
  if (route.query.sort !== sortBy.value || route.query.dir !== order.value)
    writeQuery()
})

// What the listing may show, as in Suite: owner only outside your own space, access not in Trash,
// and the date column reads "Opened" in Recent.
const inOwnSpace = computed(() => {
  if (searching.value) return false
  if (dest.value === 'personal') return true
  return dest.value === 'folder' && rootKey.value === 'personal'
})
const offered = computed<Record<ColumnKey, boolean>>(() => ({
  access: !inTrash.value || searching.value,
  owner: !inOwnSpace.value,
  modified: true,
  type: true,
  size: true,
}))
const dateColumn = computed(() =>
  dest.value === 'recent' && !searching.value ? 'opened' : 'modified',
)
const cols = computed(() => {
  const out = {} as Record<ColumnKey, boolean>
  for (const k of Object.keys(offered.value) as ColumnKey[])
    out[k] = offered.value[k] && columns.value[k]
  return out
})
const offersRowControls = computed(
  () => !loading.value && rows.value.length > 0,
)
const offersTypeFilter = computed(
  () =>
    !loading.value &&
    (baseRows.value.length > 0 || typeFilter.value.length > 0),
)
const failed = computed(
  () => demo.value === 'Error' || (dest.value === 'folder' && !folder.value),
)
const viewOnly = computed(
  () =>
    !!folder.value && folder.value.role < 30 && folder.value.state === 'Active',
)
const canCreate = computed(() => {
  if (dest.value === 'personal') return true
  if (dest.value === 'folder')
    return (
      !!folder.value &&
      folder.value.state === 'Active' &&
      folder.value.role >= 30
    )
  return false
})
const parentId = computed(() =>
  dest.value === 'folder' ? (folder.value?.id ?? ROOT) : ROOT,
)

const ROOT_LABEL: Record<string, string> = {
  personal: 'My files',
  shared: 'Shared with me',
  recent: 'Recent',
  starred: 'Starred',
  trash: 'Trash',
}
const ROOT_PATH: Record<string, string> = {
  personal: '/',
  shared: '/shared-with-me',
  recent: '/recent',
  starred: '/starred',
  trash: '/trash',
}
const trail = computed(() => (folder.value ? trailOf(folder.value.id) : []))
const rootKey = computed(() => {
  if (dest.value !== 'folder') return dest.value
  if (folder.value?.state === 'Trashed') return 'trash'
  return folder.value?.space === 'shared' ? 'shared' : 'personal'
})
const crumbs = computed(() => {
  const base = [
    {
      label: ROOT_LABEL[rootKey.value],
      route: dest.value === 'folder' ? ROOT_PATH[rootKey.value] : undefined,
    },
  ]
  const inner = trail.value.map((n, i) => ({
    label: n.title,
    route: i < trail.value.length - 1 ? pathOf(n) : undefined,
  }))
  return [...base, ...inner]
})
const heading = computed(() => crumbs.value[crumbs.value.length - 1].label)
const backTo = computed(() => {
  if (dest.value !== 'folder' || !folder.value) return null
  const p = byId(folder.value.parent)
  return p && p.id !== ROOT && p.id !== SHARED_ROOT
    ? pathOf(p)
    : ROOT_PATH[rootKey.value]
})

const trashedRoot = computed(() =>
  dest.value === 'folder' && folder.value?.state === 'Trashed'
    ? (trail.value.find((n) => n.trashRoot) ?? null)
    : null,
)

// ------------------------------------------------------------ empty copy
const empty = computed(() => {
  if (searching.value)
    return {
      icon: 'lucide-search',
      title: `No results for “${term.value.trim()}”`,
      description: 'Try a different search term.',
      action: 'search',
    }
  if (typeFilter.value.length) {
    const noun =
      typeFilter.value.length === 1
        ? (TYPE_FILTERS.find((t) => t.value === typeFilter.value[0])?.noun ??
          'files')
        : 'files'
    return {
      icon: 'lucide-filter',
      title: `No ${noun} here`,
      description: 'Try another type, or clear the filter.',
      action: 'filter',
    }
  }
  switch (dest.value) {
    case 'personal':
      return {
        icon: 'lucide-folder-open',
        title: 'No files yet',
        description: 'Use New to create a folder or a document.',
        action: 'upload',
      }
    case 'shared':
      return {
        icon: 'lucide-users',
        title: 'Nothing shared with you yet',
        description:
          'Files and folders that people share with you will appear here.',
      }
    case 'recent':
      return {
        icon: 'lucide-clock',
        title: 'No recent files',
        description: 'Files you open will appear here.',
      }
    case 'starred':
      return {
        icon: 'lucide-star',
        title: 'No starred files',
        description: 'Star a file or folder to find it here quickly.',
      }
    case 'trash':
      return {
        icon: 'lucide-trash-2',
        title: 'Trash is empty',
        description:
          'Items you move to Trash stay here for 30 days, then are deleted forever.',
      }
    default:
      return folder.value?.state === 'Trashed'
        ? {
            icon: 'lucide-folder-open',
            title: 'This folder is empty',
            description: 'It was empty when it was moved to Trash.',
          }
        : {
            icon: 'lucide-folder-open',
            title: 'This folder is empty',
            description: 'Nothing has been added to this folder yet.',
          }
  }
})

// ------------------------------------------------------------ dialogs
const createOpen = ref(false)
const createReq = ref<{ parent: string; kind: 'folder' | 'link' } | null>(null)
const renameOpen = ref(false)
const renameTarget = ref<DriveNode | null>(null)
const infoOpen = ref(false)
const infoId = ref<string | null>(null)
const shareOpen = ref(false)
const shareTarget = ref<DriveNode | null>(null)
const pickerOpen = ref(false)
const pickerMode = ref<'move' | 'copy' | 'restore'>('move')
const pickerItems = ref<DriveNode[]>([])
const batch = ref<BatchResult | null>(null)

function newItem(kind: 'folder' | 'link') {
  createReq.value = { parent: parentId.value, kind }
  createOpen.value = true
}

// ------------------------------------------------------------ uploads
const fileInput = ref<HTMLInputElement>()
const folderInput = ref<HTMLInputElement>()
function upload(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? []).map((f) => ({
    name: f.name,
    size: f.size,
    type: f.type,
  }))
  input.value = ''
  startUploads(files, parentId.value)
}
const dragging = ref(false)
let depth = 0
useEventListener(window, 'dragenter', (e: DragEvent) => {
  if (!canCreate.value || !e.dataTransfer?.types.includes('Files')) return
  depth += 1
  dragging.value = true
})
useEventListener(window, 'dragleave', () => {
  depth = Math.max(0, depth - 1)
  if (!depth) dragging.value = false
})
useEventListener(window, 'dragover', (e: DragEvent) => {
  if (dragging.value) e.preventDefault()
})
useEventListener(window, 'drop', (e: DragEvent) => {
  if (!dragging.value) return
  e.preventDefault()
  depth = 0
  dragging.value = false
  const files = Array.from(e.dataTransfer?.files ?? []).map((f) => ({
    name: f.name,
    size: f.size,
    type: f.type,
  }))
  startUploads(files, parentId.value)
})
const dropLabel = computed(() =>
  folder.value ? folder.value.title : 'My files',
)

// ------------------------------------------------------------ actions
const clear = () => (selected.value = [])
function removeFromRecent() {
  selectedNodes.value.forEach((n) => (n.opened = null))
  clear()
}
function openNode(n: DriveNode) {
  if (n.kind === 'link') {
    if (n.url) window.open(n.url, '_blank', 'noopener')
    return
  }
  if (n.state === 'Active') markOpened(n)
  router.push(pathOf(n))
}
function openTab(n: DriveNode) {
  if (n.kind === 'link' && n.url) window.open(n.url, '_blank', 'noopener')
  else window.open(`${location.pathname}#${pathOf(n)}`, '_blank')
}
function showInFolder(n: DriveNode) {
  const p = byId(n.parent)
  if (!p || p.id === ROOT) router.push('/')
  else if (p.id === SHARED_ROOT) router.push('/shared-with-me')
  else router.push(pathOf(p))
}
async function copyLink(n: DriveNode) {
  try {
    await navigator.clipboard?.writeText(
      `${location.origin}${location.pathname}#${pathOf(n)}`,
    )
  } catch {}
  toast.success('Link copied')
}
function download(items: DriveNode[]) {
  const one = items.length === 1 ? items[0] : null
  if (one && one.kind === 'file' && (one.text || one.preview)) {
    const a = document.createElement('a')
    a.href =
      one.preview ??
      URL.createObjectURL(
        new Blob([one.text ?? ''], { type: one.mime ?? 'text/plain' }),
      )
    a.download = one.title
    a.click()
    return
  }
  toast.success(
    one ? `Downloading “${one.title}”` : `Downloading ${items.length} items`,
  )
}
function startMove(
  items: DriveNode[],
  mode: 'move' | 'copy' | 'restore' = 'move',
) {
  pickerItems.value = items
  pickerMode.value = mode
  pickerOpen.value = true
}
function onChoose(dest: string, title: string) {
  const items = pickerItems.value
  pickerOpen.value = false
  if (pickerMode.value === 'move') {
    const result = move(items, dest, title)
    batch.value = result.failed.length ? result : null
    clear()
  } else if (pickerMode.value === 'copy') {
    copy(items, dest, title)
    clear()
  } else {
    restore(items, dest)
    clear()
  }
}
function restoreItems(items: DriveNode[]) {
  if (items.every(parentIsActive)) {
    restore(items)
    clear()
  } else startMove(items, 'restore')
}
function purgeItems(items: DriveNode[]) {
  dialog.danger({
    title:
      items.length === 1
        ? 'Delete forever?'
        : `Delete ${items.length} items forever?`,
    message: 'You cannot undo this.',
    confirmLabel: 'Delete forever',
    onConfirm: () => {
      purge(items)
      clear()
    },
  })
}
function confirmEmptyTrash() {
  dialog.danger({
    title: 'Empty trash?',
    message: 'Delete everything in Trash forever? You cannot undo this.',
    confirmLabel: 'Empty trash',
    onConfirm: () => emptyTrash(),
  })
}
function trashItems(items: DriveNode[]) {
  trash(items)
  clear()
}

const handlers: Handlers = {
  open: openNode,
  openTab,
  showInFolder,
  share: (n) => {
    shareTarget.value = n
    shareOpen.value = true
  },
  copyLink,
  download: (n) => download([n]),
  details: (n) => {
    infoId.value = n.id
    infoOpen.value = true
  },
  rename: (n) => {
    renameTarget.value = n
    renameOpen.value = true
  },
  move: (n) => startMove([n]),
  copy: (n) => startMove([n], 'copy'),
  toggleStar: (n) => star([n]),
  select: (n) => {
    if (!selected.value.includes(n.id))
      selected.value = [...selected.value, n.id]
  },
  removeRecent: (n) => {
    n.opened = null
  },
  trash: (n) => trashItems([n]),
  restore: (n) => restoreItems([n]),
  purge: (n) => purgeItems([n]),
}
const menuFor = (n: DriveNode) => rowMenu(n, ctx.value, handlers)
const singleMenu = computed(() =>
  selectedNodes.value.length === 1 ? menuFor(selectedNodes.value[0]) : null,
)

// Phone selection: the header holds the count, the one or two actions that fit, and the rest in a sheet.
const selectionSheetOpen = ref(false)
const allCan = (key: 'move' | 'trash' | 'download' | 'restore' | 'purge') =>
  selectedNodes.value.every((n) => (can(n) as any)[key])
const selectionOptions = computed(() => {
  if (singleMenu.value) return singleMenu.value
  const items = selectedNodes.value
  const starred = items.every((n) => n.favourite)
  return [
    {
      label: 'Move',
      icon: 'lucide-folder-input',
      disabled: !allCan('move'),
      onClick: () => startMove(items),
    },
    {
      label: 'Download',
      icon: 'lucide-download',
      disabled: !allCan('download'),
      onClick: () => download(items),
    },
    {
      label: starred ? 'Unstar' : 'Star',
      icon: 'lucide-star',
      onClick: () => star(items),
    },
    ...(dest.value === 'recent'
      ? [
          {
            label: 'Remove from Recent',
            icon: 'lucide-list-x',
            onClick: removeFromRecent,
          },
        ]
      : []),
  ]
})

const newSheetOpen = ref(false)
const moreSheetOpen = ref(false)
const actionsNode = ref<DriveNode | null>(null)
const actionsOpen = computed({
  get: () => !!actionsNode.value,
  set: (open) => !open && (actionsNode.value = null),
})

const newMenu = computed(() => [
  {
    group: 'Create',
    hideLabel: true,
    options: [
      {
        label: 'Folder',
        icon: 'lucide-folder-plus',
        onClick: () => newItem('folder'),
      },
      { label: 'Link', icon: 'lucide-link', onClick: () => newItem('link') },
    ],
  },
  {
    group: 'Upload',
    hideLabel: true,
    options: [
      {
        label: 'Upload files',
        icon: 'lucide-file-up',
        onClick: () => fileInput.value?.click(),
      },
      ...(isDesktop.value
        ? [
            {
              label: 'Upload folder',
              icon: 'lucide-folder-up',
              onClick: () => folderInput.value?.click(),
            },
          ]
        : []),
    ],
  },
])
const moreMenu = computed(() =>
  [
    ...(rows.value.length || selecting.value
      ? [
          {
            group: 'This folder',
            hideLabel: true,
            options: [
              {
                label: 'Select all',
                icon: 'lucide-square-check',
                onClick: () => (selected.value = rows.value.map((n) => n.id)),
              },
            ],
          },
        ]
      : []),
    ...(isDesktop.value
      ? [
          {
            group: 'Help',
            hideLabel: true,
            options: [
              {
                label: 'Keyboard shortcuts',
                icon: 'lucide-keyboard',
                onClick: () => (shortcutsOpen.value = true),
              },
            ],
          },
        ]
      : []),
  ].filter((g) => g.options.length),
)

// ------------------------------------------------------------ shortcuts
const idle = () =>
  !createOpen.value &&
  !renameOpen.value &&
  !pickerOpen.value &&
  !shareOpen.value
useKeyboardShortcut([
  {
    combo: 'Mod+A',
    description: 'Select all',
    group: 'Files',
    handler: () => (selected.value = rows.value.map((n) => n.id)),
  },
  {
    combo: 'Escape',
    description: 'Clear selection',
    group: 'Files',
    enabled: selecting,
    handler: clear,
  },
  {
    combo: 'Ctrl+M',
    description: 'Move selected items',
    group: 'Files',
    enabled: selecting,
    handler: () =>
      selectedNodes.value.every((n) => can(n).move) &&
      startMove(selectedNodes.value),
  },
  {
    combo: 'Delete',
    description: 'Move selected items to Trash',
    group: 'Files',
    enabled: () => selecting.value && !inTrash.value,
    handler: () =>
      selectedNodes.value.every((n) => can(n).trash) &&
      trashItems(selectedNodes.value),
  },
  {
    combo: 'Mod+Backspace',
    description: 'Move selected items to Trash',
    group: 'Files',
    enabled: () => selecting.value && !inTrash.value,
    handler: () =>
      selectedNodes.value.every((n) => can(n).trash) &&
      trashItems(selectedNodes.value),
  },
  {
    combo: 'Delete',
    description: 'Delete selected items forever',
    group: 'Files',
    enabled: () => selecting.value && inTrash.value,
    handler: () =>
      selectedNodes.value.every((n) => can(n).purge) &&
      purgeItems(selectedNodes.value),
  },
  {
    combo: 'F2',
    description: 'Rename',
    group: 'Files',
    enabled: () => selectedNodes.value.length === 1,
    handler: () =>
      can(selectedNodes.value[0]).rename &&
      handlers.rename(selectedNodes.value[0]),
  },
  {
    combo: 'Mod+Enter',
    description: 'Open selected item in a new tab',
    group: 'Files',
    enabled: () => selectedNodes.value.length === 1,
    handler: () => openTab(selectedNodes.value[0]),
  },
  {
    combo: 'Alt+ArrowUp',
    description: 'Open parent folder',
    group: 'Files',
    enabled: () => !!backTo.value,
    handler: () => backTo.value && router.push(backTo.value),
  },
  {
    combo: 'S',
    description: 'Share selected item',
    group: 'Files',
    enabled: () => selectedNodes.value.length === 1,
    handler: () =>
      can(selectedNodes.value[0]).share &&
      handlers.share(selectedNodes.value[0]),
  },
  {
    combo: 'U',
    description: 'Upload files',
    group: 'Files',
    enabled: () => canCreate.value && idle(),
    handler: () => fileInput.value?.click(),
  },
  {
    combo: 'N',
    description: 'New folder',
    group: 'Files',
    enabled: () => canCreate.value && idle(),
    handler: () => newItem('folder'),
  },
])

const openedHeading = computed(() => heading.value)
function clearSearch() {
  router.replace({ query: { ...route.query, q: undefined } })
}
function retry() {
  demo.value = 'Default'
}
</script>

<template>
  <div class="flex h-full min-h-0 flex-col">
    <!-- Page header -->
    <PageHeader v-if="isDesktop">
      <Breadcrumbs :items="crumbs" />
      <div v-if="canCreate" class="ml-auto">
        <Dropdown
          :options="newMenu"
          align="end"
          :button="{ label: 'New', iconRight: 'lucide-chevron-down' }"
        />
      </div>
    </PageHeader>
    <PageHeaderMobile
      v-else-if="phone && selecting"
      :title="`${selectedNodes.length} selected`"
    >
      <template #prefix>
        <Button
          variant="ghost"
          icon="lucide-x"
          label="Cancel selection"
          @click="clear"
        />
      </template>
      <template #suffix>
        <div class="flex items-center">
          <template v-if="inTrash">
            <Button
              variant="ghost"
              icon="lucide-undo-2"
              label="Restore"
              :disabled="!allCan('restore')"
              @click="restoreItems(selectedNodes)"
            />
            <Button
              variant="ghost"
              icon="lucide-trash-2"
              label="Delete forever"
              :disabled="!allCan('purge')"
              @click="purgeItems(selectedNodes)"
            />
          </template>
          <template v-else>
            <Button
              variant="ghost"
              icon="lucide-trash-2"
              label="Move to trash"
              :disabled="!allCan('trash')"
              @click="trashItems(selectedNodes)"
            />
            <Button
              variant="ghost"
              icon="lucide-ellipsis"
              label="More actions"
              @click="selectionSheetOpen = true"
            />
          </template>
        </div>
      </template>
    </PageHeaderMobile>
    <PageHeaderMobile v-else :title="openedHeading">
      <template v-if="backTo" #prefix>
        <Button
          variant="ghost"
          icon="lucide-chevron-left"
          label="Back"
          :route="backTo"
        />
      </template>
      <template v-if="canCreate" #suffix>
        <Button
          variant="ghost"
          icon="lucide-plus"
          aria-label="New"
          @click="newSheetOpen = true"
        />
      </template>
    </PageHeaderMobile>

    <div class="min-h-0 flex-1 overflow-y-auto">
      <div class="flex w-full flex-col gap-4 px-3 pb-24 pt-4 sm:px-5 sm:pb-10">
        <!-- Trashed folder notice -->
        <Alert
          v-if="dest === 'folder' && folder?.state === 'Trashed' && !failed"
          theme="amber"
          title="This folder is in Trash"
          :description="
            trashedRoot && trashedRoot.id !== folder?.id
              ? `Restore “${trashedRoot.title}” to use its contents.`
              : 'Restore it to use its contents.'
          "
          :primary-action="
            trashedRoot && trashedRoot.id !== folder?.id
              ? {
                  label: `Open “${trashedRoot.title}”`,
                  onClick: () => router.push(pathOf(trashedRoot!)),
                }
              : {
                  label: 'Restore',
                  onClick: () => folder && restoreItems([folder]),
                }
          "
          :secondary-action="
            trashedRoot && trashedRoot.id === folder?.id && can(folder).purge
              ? {
                  label: 'Delete forever',
                  onClick: () => purgeItems([folder!]),
                }
              : undefined
          "
        />
        <BatchOutcome :result="batch" verb="move" @dismiss="batch = null" />

        <template v-if="!failed">
          <!-- Toolbar -->
          <div class="flex min-h-7 items-center gap-2">
            <SelectionBar
              v-if="selecting && !phone"
              class="min-w-0 flex-1"
              :items="selectedNodes"
              :loaded="rows.length"
              :more="more"
              :destination="inTrash ? 'trash' : dest"
              :menu="singleMenu"
              :is-desktop="isDesktop"
              @done="clear"
              @move="startMove(selectedNodes)"
              @download="download(selectedNodes)"
              @star="star(selectedNodes)"
              @trash="trashItems(selectedNodes)"
              @remove-recent="removeFromRecent"
              @restore="restoreItems(selectedNodes)"
              @purge="purgeItems(selectedNodes)"
            />
            <template v-else>
              <div
                class="flex min-w-0 max-w-64 flex-1 items-center gap-1 max-sm:max-w-none"
              >
                <Button
                  class="min-w-0 max-w-full flex-1 [button&]:justify-start"
                  variant="outline"
                  icon-left="lucide-search"
                  :label="term || 'Search all files'"
                  aria-label="Search all files"
                  @click="openSearch(term)"
                />
                <Button
                  v-if="term"
                  variant="ghost"
                  icon="lucide-x"
                  aria-label="Clear search"
                  @click="clearSearch"
                />
              </div>
              <MultiSelect
                v-if="offersTypeFilter"
                v-model="typeFilter"
                :options="
                  TYPE_FILTERS.map((t) => ({ label: t.label, value: t.value }))
                "
                placeholder="Type"
                hide-search
                class="w-36 max-sm:hidden"
              >
                <template #footer="{ clear: clearTypes }">
                  <div
                    class="flex justify-end border-t border-outline-gray-1 p-1.5"
                  >
                    <Button
                      variant="ghost"
                      label="Clear"
                      :disabled="!typeFilter.length"
                      @click="clearTypes"
                    />
                  </div>
                </template>
              </MultiSelect>
              <span class="flex-1 max-sm:hidden" />
              <Button
                v-if="dest === 'trash' && rows.length && !searching"
                label="Empty trash"
                icon-left="lucide-trash-2"
                @click="confirmEmptyTrash"
              />
              <ViewSettings
                v-if="offersRowControls"
                :view="view"
                :arrangeable="arrangeable"
                :in-own-space="inOwnSpace"
                :offered="offered"
                :date-column="dateColumn"
                @update:view="setView"
              />
              <Button
                v-if="moreMenu.length && !isDesktop"
                variant="ghost"
                icon="lucide-ellipsis"
                aria-label="More file actions"
                @click="moreSheetOpen = true"
              />
              <Dropdown
                v-else-if="moreMenu.length"
                :options="moreMenu"
                align="end"
                :button="{
                  variant: 'ghost',
                  icon: 'lucide-ellipsis',
                  tooltip: 'More file actions',
                  'aria-label': 'More file actions',
                }"
              />
            </template>
          </div>

          <!-- Body -->
          <FilesListing
            v-if="loading || rows.length"
            v-model:selected="selected"
            :rows="rows"
            :view="view"
            :ctx="ctx"
            :menu-for="menuFor"
            :loading="loading"
            :cols="cols"
            :show-location="
              dest === 'recent' || dest === 'starred' || searching
            "
            @open="openNode"
            @actions="actionsNode = $event"
          />
          <div
            v-else-if="empty.action === 'upload'"
            class="flex min-h-[18rem] flex-col items-center justify-center gap-3 rounded-6 px-4 py-10 text-center transition-colors sm:px-6 sm:py-16"
            :class="dragging && 'bg-surface-gray-1'"
            role="status"
          >
            <EmptyIllustration />
            <div class="space-y-1">
              <p class="text-base-medium text-ink-gray-8">
                Drop files here to upload
              </p>
              <p class="text-p-sm text-ink-gray-5">
                or use New to create a folder or document
              </p>
            </div>
            <Button
              variant="subtle"
              label="Upload files"
              @click="fileInput?.click()"
            />
          </div>
          <PageState
            v-else
            :icon="empty.icon"
            :title="empty.title"
            :description="empty.description"
          >
            <Button
              v-if="empty.action === 'search'"
              icon-left="lucide-search"
              label="Clear search"
              @click="clearSearch"
            />
            <Button
              v-else-if="empty.action === 'filter'"
              label="Clear filter"
              @click="typeFilter = []"
            />
          </PageState>

          <div v-if="more && !loading" class="flex justify-center">
            <Button
              :label="`Load more (${sorted.length - limit} left)`"
              @click="limit += 50"
            />
          </div>
        </template>

        <PageState v-else icon="lucide-cloud-off" title="Could not load files">
          <Button icon-left="lucide-refresh-cw" label="Retry" @click="retry" />
        </PageState>

        <p v-if="viewOnly && !failed" class="text-p-sm text-ink-gray-5">
          You can view and download files in this folder.
        </p>
      </div>
    </div>

    <!-- Hidden pickers -->
    <input
      ref="fileInput"
      type="file"
      multiple
      class="hidden"
      tabindex="-1"
      @change="upload"
    />
    <input
      ref="folderInput"
      type="file"
      multiple
      webkitdirectory
      class="hidden"
      tabindex="-1"
      @change="upload"
    />

    <div
      v-if="dragging && (loading || rows.length || empty.action !== 'upload')"
      class="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-surface-base/80 p-6"
      role="status"
    >
      <div
        class="flex items-center gap-2 rounded-6 border border-dashed border-outline-gray-3 bg-surface-base px-6 py-5 text-lg text-ink-gray-8"
      >
        <span class="lucide-upload size-5" aria-hidden="true" />
        Drop to upload to {{ dropLabel }}
      </div>
    </div>

    <!-- A phone's menus are sheets, drawn from the same options the dropdowns take. -->
    <template v-if="!isDesktop">
      <PhoneOptionSheet
        v-model:open="newSheetOpen"
        title="New"
        :options="newMenu"
      />
      <PhoneOptionSheet
        v-model:open="selectionSheetOpen"
        :title="`${selectedNodes.length} selected`"
        :options="selectionOptions"
      />
      <PhoneOptionSheet
        v-model:open="moreSheetOpen"
        title="More file actions"
        :options="moreMenu"
      />
      <PhoneOptionSheet
        v-model:open="actionsOpen"
        :title="actionsNode?.title"
        :options="actionsNode ? menuFor(actionsNode) : []"
      />
    </template>

    <CreateNodeDialog v-model:open="createOpen" :request="createReq" />
    <RenameDialog v-model:open="renameOpen" :node="renameTarget" />
    <NodeInfoDialog v-model:open="infoOpen" :node="infoId" />
    <ShareDialog v-model:open="shareOpen" :node="shareTarget" />
    <FolderPicker
      v-model:open="pickerOpen"
      :mode="pickerMode"
      :items="pickerItems"
      @choose="onChoose"
    />
  </div>
</template>
