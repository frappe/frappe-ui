// Shapes for the Suite mail variant. Local demo data only: there is no server.

export type Person = { name?: string; email: string }

export type Attachment = {
  name: string
  type: 'pdf' | 'image' | 'sheet' | 'doc' | 'zip'
  size: number
}

export type Message = {
  id: string
  from: Person
  to: Person[]
  cc?: Person[]
  bcc?: Person[]
  at: string // ISO time
  body: string[]
  attachments?: Attachment[]
  seen: boolean
  draft?: boolean
}

export type Mailbox = 'inbox' | 'sent' | 'drafts' | 'archive' | 'junk' | 'trash'

export type Category =
  | 'primary'
  | 'updates'
  | 'forums'
  | 'promotions'
  | 'social'

export type Thread = {
  id: string
  mailbox: Mailbox
  category: Category
  starred: boolean
  snoozedUntil: string | null
  folders: string[] // custom folders (Work, Personal), shown as chips
  subject: string
  messages: Message[]
}

// A sidebar destination. `key` is what the list view filters on.
export type ViewKey =
  | 'inbox'
  | 'starred'
  | 'snoozed'
  | 'sent'
  | 'drafts'
  | 'archive'
  | 'junk'
  | 'trash'
  | 'search'
  | `folder:${string}`
