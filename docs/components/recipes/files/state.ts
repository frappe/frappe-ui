import { computed, ref } from 'vue'
import { toast } from 'frappe-ui'
import dayjs from 'dayjs'
import {
  ME,
  ROOT,
  SHARED_ROOT,
  BASE_USED,
  QUOTA,
  seedNodes,
  seedGrants,
  seedThreads,
  seedVersions,
  type Grant,
  type Thread,
  type Version,
} from './data'
import type { DriveNode, Kind } from './lib/files'
import { formatBytes, slugify } from './lib/files'

// Plain refs only: this is the whole data layer.
export const nodes = ref<DriveNode[]>(seedNodes())
export const grants = ref<Record<string, Grant[]>>(structuredClone(seedGrants))
export const threads = ref<Thread[]>(structuredClone(seedThreads))
export const versions = ref<Version[]>(structuredClone(seedVersions))

// Chrome that several screens open
export const panelOpen = ref(false) // phone: the locations sheet
export const shortcutsOpen = ref(false)
export const driveEmpty = ref(false) // set by the browse page's First use state

export const byId = (id: string) => nodes.value.find((n) => n.id === id) ?? null
export const childrenOf = (id: string) =>
  nodes.value.filter((n) => n.parent === id)

export function trailOf(id: string): DriveNode[] {
  const trail: DriveNode[] = []
  let current = byId(id)
  while (current) {
    trail.unshift(current)
    current = byId(current.parent)
  }
  return trail
}

export function sizeOf(n: DriveNode): number {
  if (n.kind !== 'folder') return n.size
  return childrenOf(n.id)
    .filter((c) => c.state === n.state)
    .reduce((sum, c) => sum + sizeOf(c), 0)
}

export function pathOf(n: Pick<DriveNode, 'id' | 'title' | 'kind'>) {
  if (n.kind === 'folder') return `/f/${n.id}/${slugify(n.title)}`
  return n.kind === 'document' ? `/doc/${n.id}` : `/file/${n.id}`
}

export const used = computed(
  () =>
    BASE_USED +
    nodes.value
      .filter((n) => n.id.startsWith('up-') && n.state === 'Active')
      .reduce((s, n) => s + n.size, 0),
)
export const usedFor = (empty: boolean) => (empty ? 0 : used.value)
export { QUOTA, ME, ROOT, SHARED_ROOT }

function subject(items: DriveNode[]) {
  return items.length === 1 ? `“${items[0].title}”` : `${items.length} items`
}

function announce(done: string, undo: () => void, undone: string) {
  toast.success(done, {
    duration: 10000,
    action: {
      label: 'Undo',
      onClick: () => {
        undo()
        toast.success(undone)
      },
    },
  })
}

function descendants(id: string): DriveNode[] {
  return childrenOf(id).flatMap((c) => [c, ...descendants(c.id)])
}

export function star(items: DriveNode[], value?: boolean) {
  const next = value ?? !items.every((i) => i.favourite)
  for (const i of items) i.favourite = next
}

export function rename(n: DriveNode, title: string) {
  n.title = title.trim()
  n.modified = dayjs().toISOString()
}

export function trash(items: DriveNode[]) {
  const ids = items.map((i) => i.id)
  for (const i of items) {
    i.state = 'Trashed'
    i.trashRoot = true
    for (const d of descendants(i.id)) d.state = 'Trashed'
  }
  announce(
    `Moved ${subject(items)} to Trash`,
    () => restoreQuiet(ids),
    `Restored ${subject(items)}`,
  )
}

function restoreQuiet(ids: string[]) {
  for (const id of ids) {
    const n = byId(id)
    if (!n) continue
    n.state = 'Active'
    n.trashRoot = false
    for (const d of descendants(id)) d.state = 'Active'
  }
}

export const parentIsActive = (n: DriveNode) => {
  const p = byId(n.parent)
  return (
    n.parent === ROOT ||
    n.parent === SHARED_ROOT ||
    (!!p && p.state === 'Active')
  )
}

export function restore(items: DriveNode[], destination?: string) {
  const ids = items.map((i) => i.id)
  if (destination) for (const i of items) i.parent = destination
  restoreQuiet(ids)
  announce(
    `Restored ${subject(items)}`,
    () => {
      for (const i of items) {
        i.state = 'Trashed'
        i.trashRoot = true
        for (const d of descendants(i.id)) d.state = 'Trashed'
      }
    },
    `Moved ${subject(items)} back to Trash`,
  )
}

export function purge(items: DriveNode[]) {
  const gone = new Set(
    items.flatMap((i) => [i.id, ...descendants(i.id).map((d) => d.id)]),
  )
  nodes.value = nodes.value.filter((n) => !gone.has(n.id))
  toast.success(`Deleted ${subject(items)} forever`)
}

export function emptyTrash() {
  purge(nodes.value.filter((n) => n.state === 'Trashed' && n.trashRoot))
}

export interface Failure {
  id: string
  message: string
}
export interface BatchResult {
  ok: string[]
  failed: Failure[]
}

export function isInside(id: string, ancestor: string): boolean {
  return trailOf(id).some((n) => n.id === ancestor)
}

export function move(
  items: DriveNode[],
  destination: string,
  destinationTitle: string,
): BatchResult {
  const result: BatchResult = { ok: [], failed: [] }
  const from = new Map<string, string>()
  for (const i of items) {
    const clash = childrenOf(destination).find(
      (c) => c.state === 'Active' && c.title === i.title && c.id !== i.id,
    )
    if (isInside(destination, i.id)) {
      result.failed.push({
        id: i.id,
        message: 'A folder cannot be moved into itself.',
      })
    } else if (clash) {
      result.failed.push({
        id: i.id,
        message: `A ${clash.kind === 'folder' ? 'folder' : 'file'} named “${i.title}” is already in this folder.`,
      })
    } else {
      from.set(i.id, i.parent)
      i.parent = destination
      result.ok.push(i.id)
    }
  }
  const moved = items.filter((i) => result.ok.includes(i.id))
  if (moved.length)
    announce(
      `Moved ${subject(moved)} to ${destinationTitle}`,
      () => {
        for (const m of moved) m.parent = from.get(m.id) ?? ROOT
      },
      `Moved ${subject(moved)} back`,
    )
  return result
}

let copySeq = 0
export function copy(
  items: DriveNode[],
  destination: string,
  destinationTitle: string,
) {
  for (const i of items) {
    const clash = childrenOf(destination).some(
      (c) => c.state === 'Active' && c.title === i.title,
    )
    const dot = i.title.lastIndexOf('.')
    const title = clash
      ? dot > 0 && i.kind !== 'folder'
        ? `${i.title.slice(0, dot)} (copy)${i.title.slice(dot)}`
        : `${i.title} (copy)`
      : i.title
    const clone: DriveNode = {
      ...i,
      id: `copy-${++copySeq}`,
      parent: destination,
      title,
      owner: ME.id,
      role: 50,
      space: byId(destination)?.space ?? 'personal',
      favourite: false,
      modified: dayjs().toISOString(),
      creation: dayjs().toISOString(),
      audience: { kind: 'people', people: 1 },
    }
    nodes.value.push(clone)
    if (i.kind === 'folder')
      for (const c of childrenOf(i.id).filter((c) => c.state === 'Active'))
        copy([c], clone.id, title)
  }
  if (items.length)
    toast.success(`Copied ${subject(items)} to ${destinationTitle}`)
}

export function createNode(
  parent: string,
  kind: Kind,
  title: string,
  url?: string,
  extra: Partial<DriveNode> = {},
): DriveNode {
  const p = byId(parent)
  const node: DriveNode = {
    id: `new-${nodes.value.length}-${Date.now() % 100000}`,
    parent,
    space: p?.space ?? 'personal',
    kind,
    title,
    mime: null,
    size: 0,
    creation: dayjs().toISOString(),
    modified: dayjs().toISOString(),
    opened: null,
    owner: ME.id,
    favourite: false,
    state: 'Active',
    trashRoot: false,
    role: 50,
    audience: kind === 'link' ? null : { kind: 'people', people: 1 },
    url,
    ...extra,
  }
  nodes.value.push(node)
  return node
}

export function markOpened(n: DriveNode) {
  n.opened = dayjs().toISOString()
}

// ---------------------------------------------------------------- uploads

export type UploadState =
  | 'waiting'
  | 'uploading'
  | 'done'
  | 'failed'
  | 'cancelled'
  | 'skipped'
export interface UploadEntry {
  id: string
  title: string
  size: number
  sent: number
  state: UploadState
  parent: string
  node?: string
  error?: string
  mime: string | null
}
export const uploads = ref<UploadEntry[]>([])
export const trackerOpen = ref(false)

export interface Collision {
  file: { name: string; size: number; type: string }
  parent: string
  freeTitle: string
}
export const collisions = ref<Collision[]>([])
let applyAll: { action: 'keep' | 'replace' | 'skip' | 'rename' } | null = null

export const MAX_UPLOAD = 100 * 1024 * 1024

function freeName(parent: string, title: string) {
  const dot = title.lastIndexOf('.')
  const stem = dot > 0 ? title.slice(0, dot) : title
  const ext = dot > 0 ? title.slice(dot) : ''
  let n = 1
  let candidate = `${stem} (${n})${ext}`
  while (
    childrenOf(parent).some(
      (c) => c.state === 'Active' && c.title === candidate,
    )
  ) {
    n += 1
    candidate = `${stem} (${n})${ext}`
  }
  return candidate
}

export function startUploads(
  files: { name: string; size: number; type: string }[],
  parent: string,
) {
  if (!files.length) return
  applyAll = null
  trackerOpen.value = true
  for (const file of files) {
    const clash = childrenOf(parent).some(
      (c) =>
        c.state === 'Active' && c.title === file.name && c.kind !== 'folder',
    )
    if (clash)
      collisions.value.push({
        file,
        parent,
        freeTitle: freeName(parent, file.name),
      })
    else enqueue(file, parent, file.name)
  }
}

export function resolveCollision(
  choice: { action: 'keep' | 'replace' | 'skip' | 'rename'; title?: string },
  all: boolean,
) {
  const item = collisions.value.shift()
  if (!item) return
  if (all) applyAll = { action: choice.action }
  apply(item, choice)
  if (all) {
    for (const rest of collisions.value.splice(0))
      apply(rest, {
        action: choice.action === 'rename' ? 'keep' : choice.action,
      })
  }
}

function apply(item: Collision, choice: { action: string; title?: string }) {
  if (choice.action === 'skip') {
    uploads.value.push({
      id: `u-${Math.random()}`,
      title: item.file.name,
      size: item.file.size,
      sent: 0,
      state: 'skipped',
      parent: item.parent,
      mime: item.file.type,
    })
  } else if (choice.action === 'replace') {
    const old = childrenOf(item.parent).find(
      (c) => c.title === item.file.name && c.state === 'Active',
    )
    if (old) nodes.value = nodes.value.filter((n) => n.id !== old.id)
    enqueue(item.file, item.parent, item.file.name)
  } else if (choice.action === 'rename') {
    enqueue(item.file, item.parent, choice.title ?? item.freeTitle)
  } else {
    enqueue(item.file, item.parent, item.freeTitle)
  }
}

function enqueue(
  file: { size: number; type: string },
  parent: string,
  title: string,
) {
  const entry: UploadEntry = {
    id: `u-${Math.random().toString(36).slice(2)}`,
    title,
    size: file.size,
    sent: 0,
    state: file.size > MAX_UPLOAD ? 'failed' : 'waiting',
    parent,
    mime: file.type || null,
    error:
      file.size > MAX_UPLOAD
        ? `Files can be up to ${formatBytes(MAX_UPLOAD)}. This one is ${formatBytes(file.size)}.`
        : undefined,
  }
  uploads.value.push(entry)
  pump()
}

let timer: ReturnType<typeof setInterval> | null = null
function pump() {
  if (timer) return
  timer = setInterval(() => {
    const current =
      uploads.value.find((u) => u.state === 'uploading') ??
      uploads.value.find((u) => u.state === 'waiting')
    if (!current) {
      clearInterval(timer!)
      timer = null
      return
    }
    current.state = 'uploading'
    current.sent = Math.min(
      current.size,
      current.sent + Math.max(current.size / 14, 40 * 1024),
    )
    if (current.sent >= current.size) {
      current.state = 'done'
      const node = createNode(
        current.parent,
        'file',
        current.title,
        undefined,
        {
          id: `up-${current.id}`,
          mime: current.mime,
          size: current.size,
        },
      )
      current.node = node.id
    }
  }, 220)
}

export function cancelUpload(id: string) {
  const u = uploads.value.find((x) => x.id === id)
  if (u && (u.state === 'waiting' || u.state === 'uploading'))
    u.state = 'cancelled'
}
export function cancelAll() {
  uploads.value
    .filter((u) => u.state === 'waiting' || u.state === 'uploading')
    .forEach((u) => (u.state = 'cancelled'))
}
export function retryUpload(id: string) {
  const u = uploads.value.find((x) => x.id === id)
  if (!u) return
  if (u.size > MAX_UPLOAD) return
  u.state = 'waiting'
  u.sent = 0
  u.error = undefined
  pump()
}
export function dismissUpload(id: string) {
  uploads.value = uploads.value.filter((u) => u.id !== id)
  if (!uploads.value.length) trackerOpen.value = false
}
export function closeTracker() {
  uploads.value = []
  trackerOpen.value = false
}
