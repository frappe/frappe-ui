import { computed, reactive, ref } from 'vue'
import dayjs from 'dayjs'
import { toast } from 'frappe-ui'
import {
  baseThreads,
  longTextThreads,
  manyThreads,
  studioThreads,
} from './data'
import {
  ACCOUNTS,
  ME,
  hasAttachments,
  isUnread,
  previewOf,
  threadTime,
  displayName,
  formatSnooze,
} from './format'
import type {
  Category,
  Mailbox,
  Message,
  Person,
  Thread,
  ViewKey,
} from './types'

// ---- Datasets ---------------------------------------------------------------

export type Dataset = 'base' | 'empty' | 'long' | 'many'

export const threads = ref<Thread[]>(baseThreads())
let dataset: Dataset = 'base'

const isStudio = () => ME.email === ACCOUNTS[1].email

function build(kind: Dataset): Thread[] {
  if (kind === 'empty') return []
  if (isStudio())
    return studioThreads(
      kind === 'long' ? 'long' : kind === 'many' ? 'many' : 'base',
    )
  return kind === 'long'
    ? longTextThreads()
    : kind === 'many'
      ? manyThreads()
      : baseThreads()
}

export function useDataset(next: Dataset) {
  if (next === dataset) return
  dataset = next
  threads.value = build(next)
  ui.selected = []
  ui.openUnseen = []
  undoStack.length = 0
}

// Switch the account that is reading mail: a different mailbox, a clean slate.
export function switchAccount(email: string) {
  const next = ACCOUNTS.find((a) => a.email === email)
  if (!next || next.email === ME.email) return
  Object.assign(ME, next)
  threads.value = build(dataset)
  ui.selected = []
  ui.openUnseen = []
  ui.filters = []
  ui.compose = null
  ui.tab = 'primary'
  undoStack.length = 0
}

export const byId = (id: string) =>
  threads.value.find((t) => t.id === id) ?? null

// ---- UI state ----------------------------------------------------------------

export type FilterKey = 'unread' | 'starred' | 'attachments'

export const ui = reactive({
  tab: 'primary' as Category | 'all',
  filters: [] as FilterKey[],
  selected: [] as string[],
  collapsed: [] as string[], // date groups folded shut
  openUnseen: [] as string[], // message ids that were unseen when the thread opened
  compose: null as null | {
    draftId?: string
    to?: string[]
    cc?: string[]
    subject?: string
    body?: string
  },
})

// The inbox tabs. "All mail" is every category together.
export const CATEGORIES: {
  value: Category | 'all'
  label: string
  icon: string
}[] = [
  { value: 'primary', label: 'Primary', icon: 'lucide-inbox' },
  { value: 'updates', label: 'Updates', icon: 'lucide-bell' },
  { value: 'promotions', label: 'Promotions', icon: 'lucide-tag' },
  { value: 'social', label: 'Social', icon: 'lucide-users' },
  { value: 'forums', label: 'Forums', icon: 'lucide-messages-square' },
  { value: 'all', label: 'All mail', icon: 'lucide-mails' },
]

export const FOLDERS = ['Work', 'Personal']

// ---- Views --------------------------------------------------------------------

const isSnoozed = (t: Thread) =>
  !!t.snoozedUntil && dayjs(t.snoozedUntil).isAfter(dayjs())

export function inView(t: Thread, view: ViewKey): boolean {
  if (view.startsWith('folder:'))
    return (
      t.folders.includes(view.slice(7)) &&
      t.mailbox !== 'trash' &&
      t.mailbox !== 'junk'
    )
  switch (view) {
    case 'inbox':
      return t.mailbox === 'inbox' && !isSnoozed(t)
    case 'starred':
      return t.starred && t.mailbox !== 'trash' && t.mailbox !== 'junk'
    case 'snoozed':
      return isSnoozed(t) && t.mailbox === 'inbox'
    case 'search':
      return true
    default:
      return t.mailbox === view
  }
}

const sorted = (list: Thread[]) =>
  [...list].sort((a, b) => (threadTime(b) > threadTime(a) ? 1 : -1))

export const viewTitle = (view: ViewKey) =>
  view.startsWith('folder:')
    ? view.slice(7)
    : (
        {
          inbox: 'Inbox',
          starred: 'Starred',
          snoozed: 'Snoozed',
          sent: 'Sent',
          drafts: 'Drafts',
          archive: 'Archive',
          junk: 'Junk',
          trash: 'Trash',
          search: 'Search',
        } as Record<string, string>
      )[view]

export const unreadIn = (view: ViewKey) =>
  threads.value.filter((t) => inView(t, view) && isUnread(t)).length

export const draftCount = computed(
  () => threads.value.filter((t) => t.mailbox === 'drafts').length,
)

export const categoryUnread = (c: Category | 'all') =>
  threads.value.filter(
    (t) =>
      inView(t, 'inbox') && (c === 'all' || t.category === c) && isUnread(t),
  ).length

const passes = (t: Thread, filters: FilterKey[]) =>
  filters.every((f) =>
    f === 'unread'
      ? isUnread(t)
      : f === 'starred'
        ? t.starred
        : hasAttachments(t),
  )

// The rows for a view, with the inbox tab and chips applied.
export function rowsFor(view: ViewKey): Thread[] {
  let rows = threads.value.filter((t) => inView(t, view))
  if (view === 'inbox' && ui.tab !== 'all')
    rows = rows.filter((t) => t.category === ui.tab)
  return sorted(rows.filter((t) => passes(t, ui.filters)))
}

export function toggleFilter(f: FilterKey | 'all') {
  if (f === 'all') ui.filters = []
  else
    ui.filters = ui.filters.includes(f)
      ? ui.filters.filter((x) => x !== f)
      : [...ui.filters, f]
}

// ---- Undo ---------------------------------------------------------------------

const undoStack: (() => void)[] = []

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value))
}

function restore(snapshots: Thread[], created: string[] = []) {
  for (const snap of snapshots) {
    const i = threads.value.findIndex((t) => t.id === snap.id)
    if (i >= 0) threads.value[i] = snap
    else threads.value.push(snap)
  }
  if (created.length)
    threads.value = threads.value.filter((t) => !created.includes(t.id))
}

function announce(message: string, undo: () => void) {
  undoStack.push(undo)
  toast(message, {
    duration: 6000,
    action: {
      label: 'Undo',
      onClick: () => {
        const i = undoStack.indexOf(undo)
        if (i >= 0) undoStack.splice(i, 1)
        undo()
      },
    },
  })
}

export function undoLast() {
  const undo = undoStack.pop()
  if (!undo) {
    toast('Nothing to undo')
    return
  }
  undo()
}

// Apply `change` to the threads and offer Undo.
function act(ids: string[], message: string, change: (t: Thread) => void) {
  const targets = ids.map(byId).filter((t): t is Thread => !!t)
  if (!targets.length) return
  const before = clone(targets)
  targets.forEach(change)
  ui.selected = ui.selected.filter((id) => !ids.includes(id))
  announce(message, () => restore(before))
}

const noun = (n: number) => (n === 1 ? 'Conversation' : `${n} conversations`)

export const archive = (ids: string[]) =>
  act(ids, `${noun(ids.length)} archived`, (t) => {
    t.mailbox = 'archive'
    t.snoozedUntil = null
  })

export const trash = (ids: string[]) =>
  act(ids, `${noun(ids.length)} moved to Trash`, (t) => {
    t.mailbox = 'trash'
    t.snoozedUntil = null
  })

export const markJunk = (ids: string[]) =>
  act(ids, `${noun(ids.length)} moved to Junk`, (t) => {
    t.mailbox = 'junk'
    t.snoozedUntil = null
  })

export const moveTo = (ids: string[], mailbox: Mailbox) =>
  act(
    ids,
    `${noun(ids.length)} moved to ${mailbox === 'inbox' ? 'Inbox' : mailbox[0].toUpperCase() + mailbox.slice(1)}`,
    (t) => {
      t.mailbox = mailbox
      t.snoozedUntil = null
    },
  )

export const toggleFolder = (ids: string[], folder: string) => {
  const targets = ids.map(byId).filter((t): t is Thread => !!t)
  const adding = targets.some((t) => !t.folders.includes(folder))
  act(ids, adding ? `Added to ${folder}` : `Removed from ${folder}`, (t) => {
    t.folders = adding
      ? [...new Set([...t.folders, folder])]
      : t.folders.filter((f) => f !== folder)
  })
}

export const snooze = (ids: string[], until: string) =>
  act(ids, `Conversation snoozed until ${formatSnooze(until)}`, (t) => {
    t.snoozedUntil = until
    t.mailbox = 'inbox'
  })

export const unsnooze = (ids: string[]) =>
  act(ids, 'Snooze removed', (t) => {
    t.snoozedUntil = null
  })

export const setSeen = (ids: string[], seen: boolean) =>
  act(ids, seen ? 'Marked as read' : 'Marked as unread', (t) => {
    if (seen) t.messages.forEach((m) => (m.seen = true))
    else {
      const last = [...t.messages].reverse().find((m) => !m.draft)
      if (last) last.seen = false
    }
  })

export function toggleStar(id: string) {
  const t = byId(id)
  if (!t) return
  const before = clone([t])
  t.starred = !t.starred
  announce(t.starred ? 'Starred' : 'Star removed', () => restore(before))
}

// Opening a thread reads it. The unseen ids stay so the thread can draw its
// "N new messages" divider, and no toast asks for an Undo on a plain read.
export function openThread(id: string) {
  const t = byId(id)
  if (!t) return
  ui.openUnseen = t.messages.filter((m) => !m.seen && !m.draft).map((m) => m.id)
  t.messages.forEach((m) => {
    if (!m.draft) m.seen = true
  })
}

// ---- Sending -------------------------------------------------------------------

let counter = 0
const newId = (prefix: string) => `${prefix}-${Date.now()}-${++counter}`

export type Outgoing = {
  to: Person[]
  cc?: Person[]
  bcc?: Person[]
  subject?: string
  body: string[]
}

export function sendReply(threadId: string, out: Outgoing) {
  const t = byId(threadId)
  if (!t) return
  const message: Message = {
    id: newId('m'),
    from: { ...ME },
    to: out.to,
    cc: out.cc,
    bcc: out.bcc,
    at: new Date().toISOString(),
    body: out.body,
    seen: true,
  }
  t.messages.push(message)
  announce('Message sent', () => {
    const i = t.messages.findIndex((m) => m.id === message.id)
    if (i >= 0) t.messages.splice(i, 1)
  })
}

export function sendNew(out: Outgoing, replaceDraftId?: string) {
  const draft = replaceDraftId
    ? clone([byId(replaceDraftId)!].filter(Boolean))
    : []
  if (replaceDraftId)
    threads.value = threads.value.filter((t) => t.id !== replaceDraftId)
  const id = newId('t')
  threads.value.push({
    id,
    mailbox: 'sent',
    category: 'primary',
    starred: false,
    snoozedUntil: null,
    folders: [],
    subject: out.subject?.trim() || '(no subject)',
    messages: [
      {
        id: newId('m'),
        from: { ...ME },
        to: out.to,
        cc: out.cc,
        bcc: out.bcc,
        at: new Date().toISOString(),
        body: out.body,
        seen: true,
      },
    ],
  })
  announce('Message sent', () => restore(draft, [id]))
}

// Every name seen in the mailbox, so a chip typed as an address still shows its name.
export function personOf(email: string): Person {
  const key = email.toLowerCase()
  for (const t of threads.value)
    for (const m of t.messages)
      for (const p of [m.from, ...m.to, ...(m.cc ?? [])])
        if (p.email.toLowerCase() === key) return p
  return { email }
}

export function saveDraft(out: Outgoing, draftId?: string) {
  const existing = draftId ? byId(draftId) : null
  if (existing) {
    const m = existing.messages[0]
    m.to = out.to
    m.cc = out.cc
    m.bcc = out.bcc
    m.body = out.body
    m.at = new Date().toISOString()
    existing.subject = out.subject?.trim() || '(no subject)'
  } else {
    threads.value.push({
      id: newId('t'),
      mailbox: 'drafts',
      category: 'primary',
      starred: false,
      snoozedUntil: null,
      folders: [],
      subject: out.subject?.trim() || '(no subject)',
      messages: [
        {
          id: newId('m'),
          from: { ...ME },
          to: out.to,
          cc: out.cc,
          bcc: out.bcc,
          at: new Date().toISOString(),
          body: out.body,
          seen: true,
          draft: true,
        },
      ],
    })
  }
  toast('Draft saved')
}

export function discardDraft(id: string) {
  const before = clone([byId(id)!].filter(Boolean))
  threads.value = threads.value.filter((t) => t.id !== id)
  announce('Draft discarded', () => restore(before))
}

// ---- Helpers shared by the compose form ------------------------------------------

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function htmlToLines(html: string): string[] {
  const text = html
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
}

export const linesToHtml = (lines: string[]) =>
  lines
    .map((l) => `<p>${l.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`)
    .join('')
