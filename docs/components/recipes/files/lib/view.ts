import { ref, watch } from 'vue'
import type { DriveNode } from './files'
import { extension, typeLabel, formatBytes } from './files'
import { personOf } from '../data'
import { sizeOf } from '../state'

export type ViewMode = 'list' | 'grid'
export type SortBy = 'title' | 'modified' | 'owner' | 'type' | 'size'
export type Order = 'asc' | 'desc'
export type ColumnKey = 'access' | 'owner' | 'modified' | 'type' | 'size'

// One preference for every folder, kept in localStorage the way Suite keeps its own.
const KEY = 'files-presentation-v1'
function load(): any {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {}
  } catch {
    return {}
  }
}
const saved = load()
const SORTS = ['title', 'modified', 'owner', 'type', 'size']

export const viewMode = ref<ViewMode | null>(
  saved.view === 'list' || saved.view === 'grid' ? saved.view : null,
)
export const sortBy = ref<SortBy>(
  SORTS.includes(saved.sort) ? saved.sort : 'title',
)
export const order = ref<Order>(saved.dir === 'desc' ? 'desc' : 'asc')
export const columns = ref<Record<ColumnKey, boolean>>({
  access: true,
  owner: true,
  modified: true,
  type: true,
  size: true,
  ...(saved.columns ?? {}),
})

watch(
  [viewMode, sortBy, order, columns],
  () => {
    try {
      localStorage.setItem(
        KEY,
        JSON.stringify({
          view: viewMode.value,
          sort: sortBy.value,
          dir: order.value,
          columns: columns.value,
        }),
      )
    } catch {}
  },
  { deep: true },
)

export const SORT_OPTIONS: { label: string; value: SortBy }[] = [
  { label: 'Name', value: 'title' },
  { label: 'Modified', value: 'modified' },
  { label: 'Owner', value: 'owner' },
  { label: 'Type', value: 'type' },
  { label: 'Size', value: 'size' },
]

export const ORDER_LABELS: Record<SortBy, [string, string]> = {
  title: ['A to Z', 'Z to A'],
  owner: ['A to Z', 'Z to A'],
  type: ['A to Z', 'Z to A'],
  modified: ['Oldest first', 'Newest first'],
  size: ['Smallest first', 'Largest first'],
}

export function chooseSort(by: SortBy) {
  sortBy.value = by
  order.value = by === 'modified' || by === 'size' ? 'desc' : 'asc'
}

export function sortNodes(
  list: DriveNode[],
  by: SortBy,
  dir: Order,
): DriveNode[] {
  const sign = dir === 'asc' ? 1 : -1
  const key = (n: DriveNode): string | number => {
    if (by === 'title') return n.title.toLowerCase()
    if (by === 'modified') return new Date(n.modified).getTime()
    if (by === 'owner') return personOf(n.owner).full_name.toLowerCase()
    if (by === 'type') return typeLabel(n).toLowerCase()
    return sizeOf(n)
  }
  return [...list].sort((a, b) => {
    // Folders stay above files when ordering by name, as in Suite.
    if (by === 'title' && (a.kind === 'folder') !== (b.kind === 'folder'))
      return a.kind === 'folder' ? -1 : 1
    const x = key(a)
    const y = key(b)
    const cmp =
      typeof x === 'number'
        ? x - (y as number)
        : String(x).localeCompare(String(y), undefined, { numeric: true })
    return cmp === 0
      ? a.title.localeCompare(b.title, undefined, { numeric: true })
      : cmp * sign
  })
}

export const TYPE_FILTERS = [
  { label: 'Folders', value: 'folder', noun: 'folders' },
  { label: 'Documents', value: 'doc', noun: 'documents' },
  { label: 'PDFs', value: 'pdf', noun: 'PDFs' },
  { label: 'Images', value: 'image', noun: 'images' },
  { label: 'Spreadsheets', value: 'csv', noun: 'spreadsheets' },
  { label: 'Archives', value: 'archive', noun: 'archives' },
]

export function summaryOf(n: DriveNode) {
  return n.kind === 'file'
    ? `${typeLabel(n)} · ${formatBytes(n.size)}`
    : typeLabel(n)
}
export { extension }
