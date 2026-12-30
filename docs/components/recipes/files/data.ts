import dayjs from 'dayjs'
import harbor from './assets/harbor.js'
import floorplan from './assets/floorplan.js'
import {
  dusk,
  market,
  rooftops,
  palette as paletteThumb,
  logo as logoThumb,
} from './assets/thumbs'
import type { DriveNode, Person, Audience, Kind } from './lib/files'

export const ME: Person = {
  id: 'anika',
  full_name: 'Anika Rao',
  email: 'anika@example.com',
}
export const PEOPLE: Person[] = [
  ME,
  { id: 'dev', full_name: 'Dev Menon', email: 'dev@example.com' },
  { id: 'priya', full_name: 'Priya Nair', email: 'priya@example.com' },
  { id: 'tomas', full_name: 'Tomás Ribeiro', email: 'tomas@example.com' },
  { id: 'mei', full_name: 'Mei Lin', email: 'mei@example.com' },
  { id: 'sam', full_name: 'Sam Okafor', email: 'sam@example.com' },
]
export const GROUPS = [
  { id: 'design', name: 'Design team', members: 5 },
  { id: 'finance', name: 'Finance', members: 3 },
]
export const personOf = (id: string) => PEOPLE.find((p) => p.id === id) ?? ME

export const QUOTA = 15 * 1024 ** 3
export const BASE_USED = Math.round(3.2 * 1024 ** 3)

const ago = (days: number, hours = 0) =>
  dayjs().subtract(days, 'day').subtract(hours, 'hour').toISOString()
const KB = 1024
const MB = 1024 * KB

export const ROOT = 'root'
export const SHARED_ROOT = 'shared-root'

interface Seed {
  id: string
  parent?: string
  kind: Kind
  title: string
  mime?: string
  size?: number
  days?: number
  hours?: number
  opened?: number | null
  owner?: string
  fav?: boolean
  trashed?: boolean
  trashRoot?: boolean
  role?: number
  aud?: Audience | null
  url?: string
  preview?: string
  text?: string
  shared?: boolean
}

function make(s: Seed): DriveNode {
  const shared = !!s.shared
  return {
    id: s.id,
    parent: s.parent ?? (shared ? SHARED_ROOT : ROOT),
    space: shared ? 'shared' : 'personal',
    kind: s.kind,
    title: s.title,
    mime: s.mime ?? null,
    size: s.size ?? 0,
    creation: ago((s.days ?? 3) + 20),
    modified: ago(s.days ?? 3, s.hours ?? 0),
    opened: s.opened == null ? null : ago(s.opened, 2),
    owner: s.owner ?? 'anika',
    favourite: !!s.fav,
    state: s.trashed ? 'Trashed' : 'Active',
    trashRoot: !!s.trashRoot,
    role: s.role ?? 50,
    audience: s.aud === undefined ? { kind: 'people', people: 1 } : s.aud,
    url: s.url,
    preview: s.preview,
    text: s.text,
  }
}

const KICKOFF = `# Harbor redesign kickoff

Notes from the first working session.

## Goals

- Cut the checkout flow to three steps
- Move every report to the new file library
- Agree owners for the first milestone

## Decisions

1. Anika owns the content audit.
2. Priya reviews the budget before the next call.
3. Dev shares the brand assets by Friday.
`

const BUDGET = `Item,Owner,Amount,Status
Site survey,Tomás Ribeiro,4200,Paid
Prototype build,Mei Lin,12800,Approved
User research,Priya Nair,6400,Pending
Printing,Sam Okafor,1350,Pending
Contingency,Anika Rao,2500,Reserved
`

const NOTES = `Weekly sync, Tuesday

- Invoices for March are with finance.
- Photos from the site visit are in Photos.
- Next review is Thursday at 10:00.
`

const seeds: Seed[] = [
  // My files
  {
    id: 'projects',
    kind: 'folder',
    title: 'Projects',
    days: 1,
    fav: true,
    opened: 0,
    aud: { kind: 'people', people: 3 },
  },
  { id: 'photos', kind: 'folder', title: 'Photos', days: 6 },
  {
    id: 'finance',
    kind: 'folder',
    title: 'Finance',
    days: 9,
    aud: { kind: 'people', people: 2 },
  },
  {
    id: 'ops',
    kind: 'folder',
    title: 'Regional operations and logistics planning archive 2024 to 2026',
    days: 30,
  },
  {
    id: 'q4plan',
    kind: 'document',
    title: 'Q4 launch plan',
    days: 0,
    hours: 3,
    opened: 0,
    fav: false,
  },
  {
    id: 'handbook',
    kind: 'file',
    title: 'Team handbook.pdf',
    mime: 'application/pdf',
    size: 2.4 * MB,
    days: 4,
    opened: 1,
    aud: { kind: 'people', people: 4 },
  },
  {
    id: 'kickoff',
    kind: 'file',
    title: 'Kickoff notes.md',
    mime: 'text/markdown',
    size: 1.2 * KB,
    days: 2,
    opened: 2,
    text: KICKOFF,
  },
  {
    id: 'budget',
    kind: 'file',
    title: 'Budget 2026.csv',
    mime: 'text/csv',
    size: 18 * KB,
    days: 5,
    fav: true,
    opened: 3,
    text: BUDGET,
  },
  {
    id: 'notes',
    kind: 'file',
    title: 'Meeting notes.txt',
    mime: 'text/plain',
    size: 2 * KB,
    days: 7,
    text: NOTES,
  },
  {
    id: 'survey',
    kind: 'file',
    title: 'Site survey photos.zip',
    mime: 'application/zip',
    size: 48 * MB,
    days: 12,
  },
  {
    id: 'blank',
    kind: 'file',
    title: 'Untitled.txt',
    mime: 'text/plain',
    size: 0,
    days: 14,
  },
  {
    id: 'design-link',
    kind: 'link',
    title: 'Design inspiration board',
    url: 'https://example.com/boards/harbor',
    days: 8,
    aud: null,
  },

  // Projects
  {
    id: 'harbor',
    parent: 'projects',
    kind: 'folder',
    title: 'Harbor redesign',
    days: 1,
    aud: { kind: 'link', people: 1 },
  },
  {
    id: 'brief',
    parent: 'projects',
    kind: 'file',
    title: 'Project brief.pdf',
    mime: 'application/pdf',
    size: 860 * KB,
    days: 10,
    fav: true,
  },
  {
    id: 'checklist',
    parent: 'projects',
    kind: 'document',
    title: 'Launch checklist',
    days: 2,
    aud: { kind: 'people', people: 3 },
  },
  {
    id: 'interviews',
    parent: 'projects',
    kind: 'file',
    title: 'Stakeholder interviews.docx',
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    size: 310 * KB,
    days: 11,
  },
  {
    id: 'concepts',
    parent: 'harbor',
    kind: 'folder',
    title: 'Concepts',
    days: 3,
  },
  {
    id: 'plan-copy',
    parent: 'harbor',
    kind: 'file',
    title: 'Site floor plan.png',
    mime: 'image/png',
    size: 1.1 * MB,
    days: 3,
    preview: floorplan,
  },
  {
    id: 'moodboard',
    parent: 'concepts',
    kind: 'file',
    title: 'Moodboard.png',
    mime: 'image/png',
    size: 940 * KB,
    days: 4,
    preview: harbor,
  },

  // Photos
  {
    id: 'sunrise',
    parent: 'photos',
    kind: 'file',
    title: 'Harbor sunrise.png',
    mime: 'image/png',
    size: 3.6 * MB,
    days: 6,
    opened: 1,
    preview: harbor,
  },
  {
    id: 'plan',
    parent: 'photos',
    kind: 'file',
    title: 'Site floor plan.png',
    mime: 'image/png',
    size: 1.1 * MB,
    days: 6,
    preview: floorplan,
  },
  {
    id: 'dock',
    parent: 'photos',
    kind: 'file',
    title: 'Dock at dusk.png',
    mime: 'image/png',
    size: 2.8 * MB,
    days: 6,
    preview: dusk,
  },
  {
    id: 'market',
    parent: 'photos',
    kind: 'file',
    title: 'Market street.png',
    mime: 'image/png',
    size: 3.1 * MB,
    days: 7,
    preview: market,
  },
  {
    id: 'roofs',
    parent: 'photos',
    kind: 'file',
    title: 'Rooftops.png',
    mime: 'image/png',
    size: 2.2 * MB,
    days: 8,
    preview: rooftops,
  },
  {
    id: 'visit-notes',
    parent: 'photos',
    kind: 'file',
    title: 'Site visit notes.txt',
    mime: 'text/plain',
    size: 2 * KB,
    days: 8,
    text: NOTES,
  },

  // Finance
  {
    id: 'inv1042',
    parent: 'finance',
    kind: 'file',
    title: 'Invoice 1042.pdf',
    mime: 'application/pdf',
    size: 142 * KB,
    days: 9,
  },
  {
    id: 'inv1043',
    parent: 'finance',
    kind: 'file',
    title: 'Invoice 1043.pdf',
    mime: 'application/pdf',
    size: 151 * KB,
    days: 9,
  },

  // Long names
  {
    id: 'ops2',
    parent: 'ops',
    kind: 'folder',
    title: 'Warehouse consolidation working group, northern region',
    days: 30,
  },
  {
    id: 'ops3',
    parent: 'ops2',
    kind: 'folder',
    title: 'Quarterly vendor performance reviews and scorecards',
    days: 30,
  },
  {
    id: 'ops4',
    parent: 'ops3',
    kind: 'folder',
    title: 'Supplier onboarding documents awaiting legal sign-off',
    days: 30,
  },
  {
    id: 'ops5',
    parent: 'ops4',
    kind: 'folder',
    title: 'Final signed copies and countersigned amendments',
    days: 30,
  },
  {
    id: 'ops-a',
    parent: 'ops5',
    kind: 'file',
    title:
      'Master services agreement between the company and Northern Freight Partners, countersigned amendment 3 of 4.pdf',
    mime: 'application/pdf',
    size: 1.8 * MB,
    days: 31,
  },
  {
    id: 'ops-b',
    parent: 'ops5',
    kind: 'file',
    title:
      'Warehouse lease renewal terms and conditions for the Rotterdam distribution centre, final.pdf',
    mime: 'application/pdf',
    size: 920 * KB,
    days: 33,
  },
  {
    id: 'ops-c',
    parent: 'ops5',
    kind: 'folder',
    title:
      'Insurance certificates and proof of coverage for subcontracted carriers',
    days: 34,
  },
  {
    id: 'ops-d',
    parent: 'ops5',
    kind: 'file',
    title: 'Customs clearance procedure overview.md',
    mime: 'text/markdown',
    size: 4 * KB,
    days: 35,
    text: KICKOFF,
  },

  // Trash
  {
    id: 'old-deck',
    kind: 'file',
    title: 'Old pitch deck.pdf',
    mime: 'application/pdf',
    size: 5.2 * MB,
    days: 2,
    trashed: true,
    trashRoot: true,
  },
  {
    id: 'march-notes',
    kind: 'file',
    title: 'Notes from March.txt',
    mime: 'text/plain',
    size: 3 * KB,
    days: 5,
    trashed: true,
    trashRoot: true,
    text: NOTES,
  },
  {
    id: 'draft',
    kind: 'folder',
    title: 'Draft assets',
    days: 4,
    trashed: true,
    trashRoot: true,
  },
  {
    id: 'logo-v1',
    parent: 'draft',
    kind: 'file',
    title: 'logo-v1.png',
    mime: 'image/png',
    size: 220 * KB,
    days: 4,
    trashed: true,
    preview: logoThumb,
  },

  // Shared with me
  {
    id: 'brand',
    shared: true,
    kind: 'folder',
    title: 'Brand assets',
    owner: 'dev',
    role: 10,
    days: 2,
    opened: 4,
    aud: { kind: 'people', people: 6 },
  },
  {
    id: 'vendors',
    shared: true,
    kind: 'folder',
    title: 'Vendor contracts',
    owner: 'priya',
    role: 40,
    days: 5,
    aud: { kind: 'people', people: 3 },
  },
  {
    id: 'budget-review',
    shared: true,
    kind: 'file',
    title: 'Budget review.pdf',
    mime: 'application/pdf',
    size: 640 * KB,
    owner: 'mei',
    role: 20,
    days: 1,
    opened: 5,
    aud: { kind: 'people', people: 4 },
  },
  {
    id: 'logo-pack',
    shared: true,
    parent: 'brand',
    kind: 'file',
    title: 'Logo pack.zip',
    mime: 'application/zip',
    size: 12 * MB,
    owner: 'dev',
    role: 10,
    days: 2,
  },
  {
    id: 'guidelines',
    shared: true,
    parent: 'brand',
    kind: 'file',
    title: 'Brand guidelines.pdf',
    mime: 'application/pdf',
    size: 4.1 * MB,
    owner: 'dev',
    role: 10,
    days: 8,
    fav: true,
  },
  {
    id: 'palette',
    shared: true,
    parent: 'brand',
    kind: 'file',
    title: 'Colour palette.png',
    mime: 'image/png',
    size: 480 * KB,
    owner: 'dev',
    role: 10,
    days: 9,
    preview: paletteThumb,
  },
  {
    id: 'type',
    shared: true,
    parent: 'brand',
    kind: 'file',
    title: 'Typography.pdf',
    mime: 'application/pdf',
    size: 1.3 * MB,
    owner: 'dev',
    role: 10,
    days: 9,
  },
  {
    id: 'supplier',
    shared: true,
    parent: 'vendors',
    kind: 'file',
    title: 'Supplier agreement.pdf',
    mime: 'application/pdf',
    size: 780 * KB,
    owner: 'priya',
    role: 40,
    days: 6,
  },
  {
    id: 'renewal',
    shared: true,
    parent: 'vendors',
    kind: 'file',
    title: 'Renewal terms.docx',
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    size: 190 * KB,
    owner: 'priya',
    role: 40,
    days: 7,
  },
]

export function seedNodes(): DriveNode[] {
  return seeds.map(make)
}

/** 230 generated files for the Many items state. */
export function manyNodes(): DriveNode[] {
  const names = ['Report', 'Invoice', 'Scan', 'Draft', 'Minutes', 'Receipt']
  return Array.from({ length: 230 }, (_, i) => {
    const name = names[i % names.length]
    const n = String(i + 1).padStart(3, '0')
    return make({
      id: `gen-${i}`,
      kind: 'file',
      title: `${name} ${n}.pdf`,
      mime: 'application/pdf',
      size: (40 + ((i * 37) % 900)) * KB,
      days: 1 + (i % 120),
      owner: ['anika', 'dev', 'priya', 'tomas'][i % 4],
    })
  })
}

export interface Grant {
  principal: string // user:<id> | group:<id> | link:<n> | general | public
  role: number
  expires?: string
  password?: boolean
  sentTo?: string
}

export const seedGrants: Record<string, Grant[]> = {
  projects: [
    { principal: 'user:priya', role: 40 },
    { principal: 'user:dev', role: 10 },
  ],
  harbor: [
    {
      principal: 'link:1',
      role: 10,
      sentTo: 'tomas@example.com',
      password: true,
    },
  ],
  finance: [{ principal: 'user:mei', role: 20 }],
  handbook: [
    { principal: 'user:priya', role: 10 },
    { principal: 'user:sam', role: 10 },
    { principal: 'group:design', role: 10 },
  ],
  checklist: [
    { principal: 'user:dev', role: 40 },
    { principal: 'user:tomas', role: 20 },
  ],
}

export interface Reply {
  id: string
  author: string
  at: string
  content: string
}
export interface Thread {
  id: string
  quote?: string
  resolved: boolean
  unread: boolean
  comments: Reply[]
}
export const seedThreads: Thread[] = [
  {
    id: 't1',
    quote: 'Beta opens to 200 partner accounts',
    resolved: false,
    unread: true,
    comments: [
      {
        id: 'c1',
        author: 'priya',
        at: ago(0, 5),
        content:
          'Can we confirm the partner list with sales before this goes out?',
      },
      {
        id: 'c2',
        author: 'dev',
        at: ago(0, 2),
        content: 'Sales confirmed 180 so far. I will chase the rest.',
      },
    ],
  },
  {
    id: 't2',
    resolved: false,
    unread: false,
    comments: [
      {
        id: 'c3',
        author: 'tomas',
        at: ago(2),
        content: 'The launch window overlaps with the Rotterdam site move.',
      },
    ],
  },
  {
    id: 't3',
    quote: 'Pricing page ships in week 3',
    resolved: true,
    unread: false,
    comments: [
      {
        id: 'c4',
        author: 'mei',
        at: ago(4),
        content: 'Moved to week 3 after the design review.',
      },
    ],
  },
]

export interface Version {
  seq: number
  label: string
  author: string
  at: string
}
export const seedVersions: Version[] = [
  { seq: 5, label: '', author: 'anika', at: ago(0, 6) },
  { seq: 4, label: 'Draft for review', author: 'anika', at: ago(1, 3) },
  { seq: 3, label: '', author: 'dev', at: ago(1, 8) },
  { seq: 2, label: '', author: 'anika', at: ago(5) },
  { seq: 1, label: 'First outline', author: 'anika', at: ago(9) },
]

export const Q4_BODY = [
  {
    h: 'Overview',
    p: 'The Q4 launch opens the new file library to partner accounts and replaces the legacy shared drives. This plan covers scope, milestones and owners.',
  },
  {
    h: 'Scope',
    p: 'Beta opens to 200 partner accounts in week 2. Pricing page ships in week 3. Migration of the legacy shared drives completes before the end of the quarter.',
  },
  {
    h: 'Milestones',
    p: 'Week 1: content audit and access review. Week 2: beta invitations. Week 3: pricing page and billing. Week 6: legacy drives switched to read-only.',
  },
  {
    h: 'Owners',
    p: 'Anika Rao owns the plan. Priya Nair owns partner communication. Dev Menon owns brand and launch assets.',
  },
]
