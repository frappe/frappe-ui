import dayjs from 'dayjs'

export type Kind = 'folder' | 'file' | 'document' | 'link'
export type FileType =
  | 'folder'
  | 'doc'
  | 'pdf'
  | 'image'
  | 'video'
  | 'audio'
  | 'text'
  | 'csv'
  | 'code'
  | 'archive'
  | 'file'
  | 'link'

export interface Person {
  id: string
  full_name: string
  email: string
}

export interface Audience {
  kind: 'people' | 'organization' | 'link' | 'public'
  people: number
}

export interface DriveNode {
  id: string
  parent: string
  space: 'personal' | 'shared'
  kind: Kind
  title: string
  mime: string | null
  size: number
  creation: string
  modified: string
  opened: string | null
  owner: string
  favourite: boolean
  state: 'Active' | 'Trashed'
  trashRoot: boolean
  role: number
  audience: Audience | null
  url?: string
  preview?: string
  text?: string
}

export const ROLES = {
  read: 10,
  comment: 20,
  upload: 30,
  edit: 40,
  manage: 50,
} as const
export const ROLE_LABELS: Record<number, string> = {
  10: 'View',
  20: 'Comment',
  30: 'Upload',
  40: 'Edit',
  50: 'Manage',
}

const UNITS = ['B', 'KB', 'MB', 'GB', 'TB']
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '—'
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024
    unit += 1
  }
  const rounded =
    unit === 0 || value >= 100 ? Math.round(value) : Math.round(value * 10) / 10
  return `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(rounded)} ${UNITS[unit]}`
}

export function formatModified(value: string | null): string {
  if (!value) return '—'
  const date = dayjs(value)
  const now = dayjs()
  const minutes = now.diff(date, 'minute')
  if (date.isSame(now, 'day') && minutes >= 0) {
    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes} min ago`
    return `${Math.floor(minutes / 60)} hr ago`
  }
  if (date.isSame(now.subtract(1, 'day'), 'day')) return 'Yesterday'
  return date.format(date.isSame(now, 'year') ? 'MMM D' : 'MMM D, YYYY')
}

export function formatDate(value: string | null): string {
  return value ? dayjs(value).format('MMM D, YYYY, h:mm A') : '—'
}

export function extension(title: string): string {
  const dot = title.lastIndexOf('.')
  return dot > 0 ? title.slice(dot + 1).toLowerCase() : ''
}

const CODE = [
  'js',
  'ts',
  'json',
  'css',
  'html',
  'py',
  'sql',
  'xml',
  'yaml',
  'yml',
]
const TEXT = ['txt', 'md', 'markdown', 'log']

export function fileType(
  n: Pick<DriveNode, 'kind' | 'title' | 'mime'>,
): FileType {
  if (n.kind === 'folder') return 'folder'
  if (n.kind === 'link') return 'link'
  if (n.kind === 'document') return 'doc'
  const ext = extension(n.title)
  const mime = n.mime ?? ''
  if (mime.startsWith('image/')) return 'image'
  if (mime === 'application/pdf' || ext === 'pdf') return 'pdf'
  if (mime.startsWith('video/')) return 'video'
  if (mime.startsWith('audio/')) return 'audio'
  if (ext === 'csv' || ext === 'tsv') return 'csv'
  if (CODE.includes(ext)) return 'code'
  if (TEXT.includes(ext) || mime.startsWith('text/')) return 'text'
  if (mime.includes('zip') || ext === 'zip') return 'archive'
  return 'file'
}

export const TYPE_META: Record<
  FileType,
  { icon: string; tint: string; label: string }
> = {
  folder: { icon: 'lucide-folder', tint: 'text-ink-gray-6', label: 'Folder' },
  doc: { icon: 'lucide-file-text', tint: 'text-ink-gray-6', label: 'Document' },
  pdf: { icon: 'lucide-file-text', tint: 'text-ink-gray-6', label: 'PDF' },
  image: { icon: 'lucide-image', tint: 'text-ink-gray-6', label: 'Image' },
  video: { icon: 'lucide-video', tint: 'text-ink-gray-6', label: 'Video' },
  audio: { icon: 'lucide-music', tint: 'text-ink-gray-6', label: 'Audio' },
  text: { icon: 'lucide-file-text', tint: 'text-ink-gray-6', label: 'Text' },
  csv: {
    icon: 'lucide-file-spreadsheet',
    tint: 'text-ink-gray-6',
    label: 'CSV',
  },
  code: { icon: 'lucide-file-code', tint: 'text-ink-gray-6', label: 'Code' },
  archive: {
    icon: 'lucide-file-archive',
    tint: 'text-ink-gray-6',
    label: 'ZIP',
  },
  file: { icon: 'lucide-file', tint: 'text-ink-gray-6', label: 'File' },
  link: { icon: 'lucide-link', tint: 'text-ink-gray-6', label: 'Link' },
}

type Typed = Pick<DriveNode, 'kind' | 'title' | 'mime'>
export const nodeIcon = (n: Typed) => TYPE_META[fileType(n)].icon
export const nodeTint = (n: Typed) => TYPE_META[fileType(n)].tint
export const typeLabel = (n: Typed) => TYPE_META[fileType(n)].label

export type PreviewKind = 'image' | 'pdf' | 'text' | 'markdown' | 'none'
export function previewKind(n: Typed): PreviewKind {
  const t = fileType(n)
  if (t === 'image') return 'image'
  if (t === 'pdf') return 'pdf'
  if (t === 'csv' || t === 'code') return 'text'
  if (t === 'text') return extension(n.title) === 'md' ? 'markdown' : 'text'
  return 'none'
}

/** Selects the part of a file name before its extension, as Suite's rename does. */
export function selectStem(input: HTMLInputElement) {
  const dot = input.value.lastIndexOf('.')
  input.setSelectionRange(0, dot > 0 ? dot : input.value.length)
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
}
