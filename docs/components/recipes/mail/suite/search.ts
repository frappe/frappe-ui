import { computed, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStorage } from '@vueuse/core'
import dayjs from 'dayjs'
import { threads } from './store'
import { ME, displayName, hasAttachments, isUnread, threadTime } from './format'
import type { Person, Thread } from './types'

// Suite's mail search, on the demo data. A search is free text plus filters
// written as `op:value` (from:maya, has:attachment, after:2026-01-01 ...).
// The committed search lives in the URL as one `q` parameter.

export const OPS = [
  'in',
  'from',
  'to',
  'cc',
  'bcc',
  'with',
  'subject',
  'after',
  'before',
  'has',
  'is',
] as const
export type Op = (typeof OPS)[number]
export type Filter = { op: Op; value: string }

const isOp = (s: string): s is Op => (OPS as readonly string[]).includes(s)

export const FOLDER_OPTIONS = [
  { value: 'inbox', label: 'Inbox', icon: 'lucide-inbox' },
  { value: 'sent', label: 'Sent', icon: 'lucide-send' },
  { value: 'drafts', label: 'Drafts', icon: 'lucide-pencil' },
  { value: 'archive', label: 'Archive', icon: 'lucide-archive' },
  { value: 'junk', label: 'Junk', icon: 'lucide-shield-alert' },
  { value: 'trash', label: 'Trash', icon: 'lucide-trash-2' },
  { value: 'work', label: 'Work', icon: 'lucide-folder' },
  { value: 'personal', label: 'Personal', icon: 'lucide-folder' },
]
export const HAS_OPTIONS = [
  { value: 'attachment', label: 'With attachments', icon: 'lucide-paperclip' },
  { value: 'no-attachment', label: 'Without attachments', icon: 'lucide-ban' },
]
export const IS_OPTIONS = [
  { value: 'read', label: 'Read', icon: 'lucide-mail-open' },
  { value: 'unread', label: 'Unread', icon: 'lucide-mail' },
]

export const PROMPTS: Record<Op, string> = {
  in: 'Choose a folder',
  from: 'Enter a sender email address',
  to: 'Enter a recipient email address',
  cc: 'Enter a Cc recipient email address',
  bcc: 'Enter a Bcc recipient email address',
  with: 'Enter an email address to find mail from or to it',
  subject: 'Enter words from the subject',
  after: 'Enter a date, for example 2026-01-01',
  before: 'Enter a date, for example 2026-01-31',
  has: 'Enter attachment or no-attachment',
  is: 'Enter read or unread',
}

// ---- Parsing and writing a query ----------------------------------------------------

const unquote = (s: string) => s.replace(/^"/, '').replace(/"$/, '')

export function normalizeFilter(op: string, raw: string): Filter {
  const o = op.toLowerCase() as Op
  let value = unquote(raw)
  if (o === 'has') value = /^no/i.test(value) ? 'no-attachment' : 'attachment'
  if (o === 'is') value = value.toLowerCase() === 'unread' ? 'unread' : 'read'
  return { op: o, value }
}

export const upsert = (filters: Filter[], f: Filter): Filter[] => [
  ...filters.filter((x) => x.op !== f.op),
  f,
]

// An empty value removes the filter.
export const setOp = (filters: Filter[], op: Op, value: string): Filter[] =>
  value
    ? upsert(filters, normalizeFilter(op, value))
    : filters.filter((f) => f.op !== op)

export function parseQuery(q: string): { text: string; filters: Filter[] } {
  let filters: Filter[] = []
  const words: string[] = []
  for (const token of q.match(/[a-z]+:(?:"[^"]*"|\S+)|"[^"]*"|\S+/gi) ?? []) {
    const m = /^([a-z]+):(.+)$/i.exec(token)
    if (m && isOp(m[1].toLowerCase()))
      filters = upsert(filters, normalizeFilter(m[1], m[2]))
    else words.push(unquote(token))
  }
  return { text: words.join(' '), filters }
}

export const serialize = (text: string, filters: Filter[]) =>
  [
    text.trim(),
    ...filters.map(
      (f) => `${f.op}:${/\s/.test(f.value) ? `"${f.value}"` : f.value}`,
    ),
  ]
    .filter(Boolean)
    .join(' ')

const folderLabel = (value: string) =>
  FOLDER_OPTIONS.find((o) => o.value === value.toLowerCase())?.label ?? value

// `from: maya`, or a plain phrase for the two yes/no filters.
export function chipLabel(f: Filter) {
  if (f.op === 'has')
    return f.value === 'attachment' ? 'With attachments' : 'Without attachments'
  if (f.op === 'is') return f.value === 'unread' ? 'Unread' : 'Read'
  if (f.op === 'in') return `in: ${folderLabel(f.value)}`
  return `${f.op}: ${f.value}`
}

// The compact form shown in the dialog's badges.
export const badgeLabel = (f: Filter) =>
  f.op === 'has' || f.op === 'is'
    ? chipLabel(f)
    : `${f.op}:${f.op === 'in' ? folderLabel(f.value) : f.value}`

// ---- Matching -------------------------------------------------------------------------

const personHas = (p: Person, q: string) =>
  (p.name ?? '').toLowerCase().includes(q) || p.email.toLowerCase().includes(q)

const everyone = (m: Thread['messages'][number]) => [
  m.from,
  ...m.to,
  ...(m.cc ?? []),
]

export const attachmentCount = (t: Thread) =>
  t.messages.reduce((n, m) => n + (m.attachments?.length ?? 0), 0)

const haystack = (t: Thread) =>
  [
    t.subject,
    ...t.messages.flatMap((m) => [
      ...everyone(m).flatMap((p) => [p.name ?? '', p.email]),
      ...m.body,
    ]),
  ]
    .join(' ')
    .toLowerCase()

function passes(t: Thread, f: Filter): boolean {
  const v = f.value.toLowerCase()
  switch (f.op) {
    case 'in':
      return t.mailbox === v || t.folders.some((x) => x.toLowerCase() === v)
    case 'from':
      return t.messages.some((m) => personHas(m.from, v))
    case 'to':
      return t.messages.some((m) => m.to.some((p) => personHas(p, v)))
    case 'cc':
      return t.messages.some((m) => (m.cc ?? []).some((p) => personHas(p, v)))
    case 'bcc':
      return t.messages.some((m) => (m.bcc ?? []).some((p) => personHas(p, v)))
    case 'with':
      return t.messages.some((m) => everyone(m).some((p) => personHas(p, v)))
    case 'subject':
      return t.subject.toLowerCase().includes(v)
    case 'after':
      return (
        !dayjs(v).isValid() ||
        !dayjs(threadTime(t)).isBefore(dayjs(v).startOf('day'))
      )
    case 'before':
      return (
        !dayjs(v).isValid() ||
        dayjs(threadTime(t)).isBefore(dayjs(v).startOf('day'))
      )
    case 'has':
      return v === 'attachment' ? hasAttachments(t) : !hasAttachments(t)
    case 'is':
      return v === 'unread' ? isUnread(t) : !isUnread(t)
  }
}

export function searchThreads(text: string, filters: Filter[]): Thread[] {
  const scoped = filters.some((f) => f.op === 'in')
  const words = text.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length && !filters.length) return []
  return threads.value
    .filter(
      (t) =>
        (scoped || (t.mailbox !== 'trash' && t.mailbox !== 'junk')) &&
        filters.every((f) => passes(t, f)) &&
        (!words.length || words.every((w) => haystack(t).includes(w))),
    )
    .sort((a, b) => (threadTime(b) > threadTime(a) ? 1 : -1))
}

// Every other person in the mailbox, most recent first.
export function contacts(): Person[] {
  const seen = new Map<string, Person>()
  const list = [...threads.value].sort((a, b) =>
    threadTime(b) > threadTime(a) ? 1 : -1,
  )
  for (const t of list)
    for (const m of [...t.messages].reverse())
      for (const p of everyone(m)) {
        const key = p.email.toLowerCase()
        if (key !== ME.email.toLowerCase() && !seen.has(key)) seen.set(key, p)
      }
  return [...seen.values()]
}

// ---- Result row bits ----------------------------------------------------------------------

export function interlocutors(t: Thread) {
  const last =
    [...t.messages].reverse().find((m) => !m.draft) ??
    t.messages[t.messages.length - 1]
  const seen = new Set<string>()
  return [last.from, ...last.to]
    .filter((p) => !seen.has(p.email) && !!seen.add(p.email))
    .map(displayName)
    .join(', ')
}

const MAILBOX: Record<string, string> = {
  inbox: 'Inbox',
  sent: 'Sent',
  drafts: 'Drafts',
  archive: 'Archive',
  junk: 'Junk',
  trash: 'Trash',
}
export const mailboxLabels = (t: Thread) => [MAILBOX[t.mailbox], ...t.folders]

export function shortDate(t: Thread) {
  const d = dayjs(threadTime(t))
  return d.isSame(dayjs(), 'day')
    ? d.format('h:mm A')
    : d.isSame(dayjs(), 'year')
      ? d.format('MMM D')
      : d.format('MMM D, YYYY')
}

// ---- Recent searches -------------------------------------------------------------------

export type Recent = { text: string; filters: Filter[]; at: number }

const SEED: Recent[] = [
  { text: 'budget', filters: [], at: 2 },
  { text: '', filters: [{ op: 'has', value: 'attachment' }], at: 1 },
]

export const recents = useStorage<Recent[]>('suite-mail-recent-searches', SEED)

export const recentLabel = (r: Recent) =>
  [r.text, ...r.filters.map(chipLabel)].filter(Boolean).join(' · ')

export function remember(text: string, filters: Filter[]) {
  const key = serialize(text, filters)
  if (!key) return
  recents.value = [
    {
      text: text.trim(),
      filters: filters.map((f) => ({ ...f })),
      at: Date.now(),
    },
    ...recents.value.filter((r) => serialize(r.text, r.filters) !== key),
  ].slice(0, 8)
}
export const forgetRecent = (r: Recent) =>
  (recents.value = recents.value.filter((x) => x !== r))
export const clearRecents = () => (recents.value = [])

// ---- Dialog and committed search --------------------------------------------------------------

export const searchUi = reactive({
  open: false,
  preset: null as string | null, // a query to open the dialog with
  failed: false, // the Error demo state: the search "doesn't go through"
  retry: null as null | (() => void),
})

export function useSearchNav() {
  const router = useRouter()
  const route = useRoute()
  const query = computed(() => parseQuery(String(route.query.q ?? '')))
  const go = (text: string, filters: Filter[], replace: boolean) =>
    router[replace ? 'replace' : 'push']({
      path: '/search',
      query: { q: serialize(text, filters) },
    })
  return {
    query,
    // "See all results": remember it and open the results page.
    commit(text: string, filters: Filter[]) {
      remember(text, filters)
      return go(text, filters, false)
    },
    replace: (text: string, filters: Filter[]) => go(text, filters, true),
  }
}
