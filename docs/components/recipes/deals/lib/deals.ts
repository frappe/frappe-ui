import { computed, reactive } from 'vue'
import dayjs from 'dayjs'

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------
export const me = 'Evan You'
export const owners = {
  evan: {
    name: 'Evan You',
    title: 'Account Executive',
    image: 'https://avatars.githubusercontent.com/u/499550?v=4',
    deals: 8,
  },
  priya: {
    name: 'Priya Nair',
    title: 'Sales Manager',
    image: 'https://i.pravatar.cc/150?img=5',
    deals: 12,
  },
  sam: {
    name: 'Sam Rivera',
    title: 'Account Executive',
    image: 'https://i.pravatar.cc/150?img=12',
    deals: 5,
  },
  ana: {
    name: 'Ana Costa',
    title: 'SDR',
    image: 'https://i.pravatar.cc/150?img=9',
    deals: 9,
  },
}
export const ownerKeys = Object.keys(owners)
export const ownerKeyOf = (name) =>
  ownerKeys.find((k) => owners[k].name === name)
export const imageOf = (name) => owners[ownerKeyOf(name)]?.image
export const logo = (org) =>
  `https://api.dicebear.com/9.x/shapes/svg?seed=${encodeURIComponent(org)}`

// ---------------------------------------------------------------------------
// Vocabulary
// ---------------------------------------------------------------------------
export const stages = [
  { status: 'Qualification', theme: 'gray' },
  { status: 'Negotiation', theme: 'amber' },
  { status: 'Ready to Close', theme: 'blue' },
  { status: 'Won', theme: 'green' },
]
export const statuses = stages.map((s) => s.status)
export const statusDot = {
  Qualification: 'bg-surface-gray-7',
  Negotiation: 'bg-surface-amber-7',
  'Ready to Close': 'bg-surface-blue-7',
  Won: 'bg-surface-green-7',
}
export const statusIcon = {
  Qualification: 'lucide-circle-dashed',
  Negotiation: 'lucide-handshake',
  'Ready to Close': 'lucide-flag',
  Won: 'lucide-trophy',
}
export const sources = [
  'Inbound',
  'Outbound',
  'Referral',
  'Partner',
  'Expansion',
  'Renewal',
]
export const territories = [
  'United States',
  'United Kingdom',
  'Germany',
  'India',
  'United Arab Emirates',
]
export const industries = [
  'Manufacturing',
  'Technology',
  'Retail',
  'Financial services',
  'Healthcare',
  'Logistics',
]
export const employeeBands = [
  '1-10',
  '10-50',
  '50-200',
  '200-1000',
  '1000-5000',
  '5000+',
]
export const priorityTheme = { High: 'red', Medium: 'amber', Low: 'gray' }

// A fixed "now", so every date reads the same on every visit.
export const NOW = dayjs('2026-12-11T10:30:00')

// ---------------------------------------------------------------------------
// Formatting
// ---------------------------------------------------------------------------
export const money = (n) => `$ ${Number(n || 0).toLocaleString('en-IN')}`
export const fmtDate = (iso) => (iso ? dayjs(iso).format('D MMM YYYY') : '')
export const dueText = (d) =>
  d.status === 'Won'
    ? `Closed ${dayjs(d.close).format('MMM D')}`
    : dayjs(d.close).format('MMM D')
export function span(minutes) {
  if (minutes < 60) return `${minutes}m`
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h`
  return `${Math.floor(minutes / 1440)}d`
}
export const ago = (minutes) => (minutes < 1 ? 'Just now' : span(minutes))

// ---------------------------------------------------------------------------
// Motion, declared once so everything that opens shares one curve (ease-out
// quint; never ease-in). `fold` goes on a `grid` wrapper whose only child is
// `min-h-0 overflow-hidden`: the row runs 0fr to 1fr.
// ---------------------------------------------------------------------------
const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'
const calm =
  typeof matchMedia !== 'undefined' &&
  matchMedia('(prefers-reduced-motion: reduce)').matches
export const fold = {
  open: {
    gridTemplateRows: '1fr',
    opacity: 1,
    transition: calm
      ? 'opacity 100ms'
      : `grid-template-rows 200ms ${EASE_OUT}, opacity 200ms ${EASE_OUT} 50ms`,
  },
  closed: {
    gridTemplateRows: '0fr',
    opacity: 0,
    transition: calm
      ? 'opacity 100ms'
      : `grid-template-rows 150ms ${EASE_OUT}, opacity 100ms ${EASE_OUT}`,
  },
}
export const turn = {
  transition: calm ? 'none' : `transform 150ms ${EASE_OUT}`,
}

// The look of rich text, shared by the composer and a posted message.
export const richText =
  'prose-sm prose-code:before:content-none prose-code:after:content-none [&_.ProseMirror>:first-child]:mt-0 [&_.ProseMirror>:last-child]:mb-0'

// ---------------------------------------------------------------------------
// Timeline items: `email`, `comment` and events (created, converted, status,
// assigned, field, note, task, contact). Bodies are HTML, what the editor speaks.
// ---------------------------------------------------------------------------
const ev = (type, actor, time, to = '', from = '', label = '') => ({
  type,
  actor,
  time,
  to,
  from,
  label,
})
const mail = (
  from,
  email,
  to,
  time,
  subject,
  html,
  attachments = [],
  cc = [],
) => ({
  type: 'email',
  from,
  email,
  to,
  cc,
  time,
  subject,
  html,
  attachments,
})
const note = (actor, time, html) => ({ type: 'comment', actor, time, html })
const asHtml = (text) => (text.startsWith('<') ? text : `<p>${text}</p>`)

const emptyBlock = '<p>(?:\\s|<br[^>]*>)*</p>'
const leading = new RegExp(`^(?:\\s|${emptyBlock})+`)
const trailing = new RegExp(`(?:\\s|${emptyBlock})+$`)
const trailingBreak = /(?:\s|<br[^>]*>)+(?=<\/p>$)/
export function trimHtml(html) {
  const out = html
    .replace(leading, '')
    .replace(trailing, '')
    .replace(trailingBreak, '')
  return out.replace(/<[^>]*>/g, '').trim() ? out : ''
}

// How a log line reads, as the CRM draws it: a verb, then either a before and
// after (`change`: both drawn as badges) or one plain target, then an optional
// tail.
export function eventParts(e) {
  const line = (verb, to = '', extra = {}) => ({
    verb,
    from: '',
    to,
    tail: '',
    change: false,
    ...extra,
  })
  const change = (verb) => line(verb, e.to, { from: e.from, change: true })
  switch (e.type) {
    case 'created':
      return line('created this deal')
    case 'converted':
      return line('converted the lead to this deal')
    case 'status':
      return e.from
        ? change('changed the status from')
        : line('changed the status to', e.to)
    case 'assigned':
      return e.from
        ? change('changed the owner from')
        : line('assigned this deal to', e.to)
    case 'field':
      return e.from
        ? change(`changed ${e.label} from`)
        : line(`set ${e.label} to`, e.to)
    case 'note':
      return line('added a note', e.to)
    case 'task':
      return line('created a task', e.to)
    case 'contact':
      return line('added', e.to, { tail: 'as a contact' })
  }
  return line('')
}
export const eventText = (e) => {
  const p = eventParts(e)
  return [p.verb, p.change ? `${p.from} to ${p.to}` : p.to, p.tail]
    .filter(Boolean)
    .join(' ')
}

// Events in a run of 3 or more fold into one "Show N changes" row.
export function segmentActivity(items) {
  const segments = []
  let run = []
  const flush = () => {
    if (!run.length) return
    if (run.length >= 3) {
      segments.push({ kind: 'fold', key: `fold-${run[0].id}`, items: run })
    } else {
      run.forEach((e) => segments.push({ kind: 'item', key: e.id, item: e }))
    }
    run = []
  }
  for (const item of items) {
    if (item.type === 'email' || item.type === 'comment') {
      flush()
      segments.push({ kind: 'item', key: item.id, item })
    } else {
      run.push(item)
    }
  }
  flush()
  return segments
}

// ---------------------------------------------------------------------------
// Fixtures: 15 deals, one of them with a full history
// ---------------------------------------------------------------------------
const phoneOf = (n) =>
  `+1 415 555 ${String(100 + ((n * 37) % 900)).padStart(4, '0')}`
const slugOf = (org) =>
  org
    .toLowerCase()
    .replace(/[^a-z\s]/g, '')
    .split(/\s+/)[0]
const contactOf = (name, designation, slug, primary, n) => ({
  id: `${slug}-${n}`,
  name,
  designation,
  email: `${name.split(' ')[0].toLowerCase()}@${slug}.com`,
  phone: phoneOf(n),
  primary,
})

const longOrg =
  'Acme Industrial Supplies and Heavy Machinery Trading Company LLC, Middle East and North Africa Regional Headquarters'
const longOrgTwo =
  'Globex Corporation International Holdings Private Limited, Hamilton Plant Procurement Division'
export const RICH_ID = 6

// [id, org, amount, owner, close, source, status, contact, designation,
//  industry, employees, probability, next step, modified (minutes ago)]
const rows = [
  [
    1,
    'Globex',
    45000,
    'priya',
    '2027-07-18',
    'Inbound',
    'Qualification',
    'Hank Scorpio',
    'Chief Executive Officer',
    'Manufacturing',
    '1000-5000',
    20,
    'Book a discovery call',
    130,
  ],
  [
    2,
    'Stark Industries',
    110000,
    'ana',
    '2027-07-22',
    'Referral',
    'Qualification',
    'Pepper Potts',
    'Chief Operating Officer',
    'Technology',
    '5000+',
    25,
    'Send the security questionnaire',
    410,
  ],
  [
    3,
    'Wayne Corp',
    32000,
    'sam',
    '2027-08-02',
    'Outbound',
    'Qualification',
    'Lucius Fox',
    'Head of Applied Sciences',
    'Manufacturing',
    '1000-5000',
    15,
    'Intro call on Thursday',
    1300,
  ],
  [
    4,
    'Cyberdyne',
    76000,
    'evan',
    '2027-08-09',
    'Outbound',
    'Qualification',
    'Miles Dyson',
    'Director of Special Projects',
    'Technology',
    '200-1000',
    20,
    'Share the case study',
    2100,
  ],
  [
    5,
    'Vandelay',
    28500,
    'priya',
    '2027-08-14',
    'Inbound',
    'Qualification',
    'Art Vandelay',
    'Importer',
    'Logistics',
    '10-50',
    10,
    'Confirm the buying committee',
    3900,
  ],
  [
    6,
    'Acme Corp',
    120000,
    'evan',
    '2027-07-12',
    'Inbound',
    'Negotiation',
    'Dana Whitfield',
    'Chief Executive Officer',
    'Manufacturing',
    '1000-5000',
    60,
    'Send the revised quote',
    45,
  ],
  [
    7,
    'Umbrella Labs',
    88000,
    'ana',
    '2027-07-15',
    'Partner',
    'Negotiation',
    'Albert Wesker',
    'VP of Research',
    'Healthcare',
    '200-1000',
    55,
    'Review the redlines with legal',
    300,
  ],
  [
    8,
    'Wonka Industries',
    54000,
    'sam',
    '2027-07-21',
    'Outbound',
    'Negotiation',
    'Willy Wonka',
    'Founder',
    'Retail',
    '50-200',
    50,
    'Agree the delivery schedule',
    840,
  ],
  [
    9,
    'Duff Co',
    39000,
    'priya',
    '2027-07-25',
    'Referral',
    'Negotiation',
    'Barney Gumble',
    'Operations Lead',
    'Retail',
    '50-200',
    45,
    'Counter on the discount',
    1700,
  ],
  [
    10,
    'Hooli',
    205000,
    'evan',
    '2027-07-09',
    'Expansion',
    'Ready to Close',
    'Gavin Belson',
    'Chief Executive Officer',
    'Technology',
    '5000+',
    85,
    'Collect the signed order form',
    90,
  ],
  [
    11,
    'Pied Piper',
    64000,
    'priya',
    '2027-07-11',
    'Inbound',
    'Ready to Close',
    'Richard Hendricks',
    'Chief Executive Officer',
    'Technology',
    '10-50',
    80,
    'Send the contract for signature',
    600,
  ],
  [
    12,
    'Massive Dynamic',
    175000,
    'ana',
    '2027-07-14',
    'Partner',
    'Ready to Close',
    'Nina Sharp',
    'Chief Operating Officer',
    'Healthcare',
    '1000-5000',
    90,
    'Schedule the kickoff',
    1100,
  ],
  [
    13,
    'Initech',
    240000,
    'sam',
    '2026-07-01',
    'Renewal',
    'Won',
    'Peter Gibbons',
    'Engineering Manager',
    'Technology',
    '200-1000',
    100,
    '',
    7200,
  ],
  [
    14,
    'Soylent Corp',
    96000,
    'evan',
    '2026-06-28',
    'Expansion',
    'Won',
    'Martin Tanner',
    'Head of Procurement',
    'Retail',
    '1000-5000',
    100,
    '',
    8600,
  ],
  [
    15,
    'Tyrell Corp',
    132000,
    'priya',
    '2026-06-20',
    'Referral',
    'Won',
    'Eldon Tyrell',
    'Chief Executive Officer',
    'Healthcare',
    '200-1000',
    100,
    '',
    11400,
  ],
]

function basicTimeline(d) {
  const actor = owners[d.owner].name
  const items = [ev('created', actor, `${6 + (d.id % 9)}d ago`)]
  if (d.status !== 'Qualification')
    items.push(
      ev('status', actor, `${1 + (d.id % 5)}d ago`, d.status, 'Qualification'),
    )
  return items
}

const richTimeline = () => [
  ev('created', 'Priya Nair', '5d ago'),
  ev('converted', 'Priya Nair', '5d ago'),
  ev('assigned', 'Priya Nair', '5d ago', 'Evan You'),
  mail(
    'Evan You',
    'evan@brightloom.io',
    'dana@acme.com',
    '4d ago',
    'Acme rollout, next steps after the demo',
    '<p>Hi Dana,</p><p>Great speaking with you and Frank earlier. As discussed, I will put together a quote covering all three plants, SSO and the audit log add-on, and send it by Thursday.</p><p>Regards,<br>Evan</p>',
  ),
  ev('note', 'Evan You', '4d ago', 'Demo call, 7 Dec'),
  ev('task', 'Evan You', '3d ago', 'Send revised quote to Dana'),
  ev('field', 'Evan You', '3d ago', '$ 1,20,000', '$ 1,05,000', 'Amount'),
  ev('status', 'Evan You', '3d ago', 'Negotiation', 'Qualification'),
  mail(
    'Dana Whitfield',
    'dana@acme.com',
    'evan@brightloom.io',
    '1d ago',
    'Re: Acme rollout, revised pricing',
    '<p>Hi Evan,</p><p>Thanks for the walkthrough. The team is happy with the scope, but the licence tier for the Hamilton plant is above what we budgeted. Could you send a revised quote with the <strong>250-seat option</strong> and the 3-year term?</p><p>Frank is copied and will confirm the procurement timeline.</p><p>Best,<br>Dana</p>',
    [{ name: 'Acme-budget-2027.xlsx', size: '38 KB' }],
    ['frank@acme.com'],
  ),
  note(
    'Priya Nair',
    '1d ago',
    '<p>Procurement usually takes 3 to 4 weeks at Acme. If we want this in the Q1 forecast, the quote has to go out by Friday.</p>',
  ),
  note(
    'Evan You',
    '20h ago',
    '<p><a href="#">@Priya Nair</a> can you approve a 10% discount on the 3-year term? Dana hinted that is what it takes to close.</p>',
  ),
  mail(
    'Evan You',
    'evan@brightloom.io',
    'dana@acme.com',
    '6h ago',
    'Revised quote for Acme',
    '<p>Hi Dana,</p><p>The revised quote is attached: 250 seats, a 3-year term and the audit log add-on, with the pricing we discussed. Let me know if Frank needs anything for procurement.</p><p>Regards,<br>Evan</p>',
    [{ name: 'Acme-quote-v2.pdf', size: '212 KB' }],
    ['frank@acme.com'],
  ),
  mail(
    'Dana Whitfield',
    'dana@acme.com',
    'evan@brightloom.io',
    '2h ago',
    'Re: Revised quote for Acme',
    '<p>Thanks Evan, this looks right. I am sending it to legal today and will come back with their comments early next week.</p><p>Dana</p>',
  ),
  note(
    'Priya Nair',
    '45m ago',
    '<p>Approved the 10% on the 3-year term. Keep it out of writing until legal is through.</p>',
  ),
]

function fromRow(r) {
  const [
    id,
    org,
    amount,
    owner,
    close,
    tag,
    status,
    cname,
    cdesig,
    industry,
    employees,
    probability,
    nextStep,
    modifiedMin,
  ] = r
  const slug = slugOf(org)
  const d = {
    id,
    org,
    amount,
    owner,
    close,
    tag,
    status,
    industry,
    employees,
    probability,
    nextStep,
    modifiedMin,
    territory: 'United States',
    revenue: amount * 60,
    website: `${slug}.com`,
    contacts: [contactOf(cname, cdesig, slug, true, id)],
    tasks: [],
    notes: [],
    timeline: [],
  }
  let items = basicTimeline(d)
  if (id === RICH_ID) {
    d.website = 'acme.com'
    d.contacts = [
      {
        ...contactOf(
          'Dana Whitfield',
          'Chief Executive Officer',
          'acme',
          true,
          1,
        ),
        email: 'dana@acme.com',
      },
      {
        ...contactOf('Frank Moreno', 'Head of Procurement', 'acme', false, 2),
        email: 'frank@acme.com',
      },
      {
        ...contactOf('Ruth Powers', '', 'acme', false, 3),
        email: 'ruth@acme.com',
      },
    ]
    d.tasks = [
      {
        id: 't1',
        title: 'Send revised quote to Dana',
        description:
          'Quote covers 250 seats, the 3-year term and the audit log add-on.',
        status: 'Done',
        priority: 'High',
        due: '2026-12-10',
        assignee: 'Evan You',
      },
      {
        id: 't2',
        title: 'Confirm the procurement timeline with Frank',
        description:
          'Frank runs the process. Ask for the three signatories and their order.',
        status: 'In Progress',
        priority: 'High',
        due: '2026-12-14',
        assignee: 'Evan You',
      },
      {
        id: 't3',
        title: 'Book the legal review of the order form',
        description:
          'Legal needs the order form and the redlines by Wednesday.',
        status: 'Todo',
        priority: 'Medium',
        due: '2026-12-18',
        assignee: 'Priya Nair',
      },
      {
        id: 't4',
        title: 'Answer the security questionnaire',
        description: "Dana's IT team sent 38 questions and 12 are still open.",
        status: 'Todo',
        priority: 'High',
        due: '2026-12-09',
        assignee: 'Evan You',
      },
      {
        id: 't5',
        title: 'Prepare the 250-seat pricing sheet',
        description: 'One page per plant, for the call with Frank.',
        status: 'Todo',
        priority: 'Medium',
        due: '2026-12-11',
        assignee: 'Ana Costa',
      },
    ]
    d.notes = [
      {
        id: 'n1',
        title: 'Demo call, 7 Dec',
        content:
          'Walked Dana and Frank through the plant dashboard. Frank asked about SSO and audit logs. Dana wants a single invoice across the three plants.',
        author: 'Evan You',
        time: '4d ago',
      },
      {
        id: 'n2',
        title: 'Procurement at Acme',
        content:
          'Three signatures are needed above $ 1,00,000: Dana, the CFO and legal. Frank runs the process and replies within a day.',
        author: 'Priya Nair',
        time: '2d ago',
      },
    ]
    items = richTimeline()
  }
  d.timeline = items.map((item, i) => ({ ...item, id: `${id}-${i}` }))
  return d
}

const firstNames = [
  'Maya',
  'Arjun',
  'Lena',
  'Tobias',
  'Chloe',
  'Rohan',
  'Ingrid',
  'Mateo',
  'Nadia',
  'Felix',
]
const lastNames = [
  'Hartley',
  'Banerjee',
  'Okafor',
  'Lindqvist',
  'Moreau',
  'Castillo',
  'Whitaker',
  'Nakamura',
  'Duarte',
  'Kowalski',
]
const stems = [
  'Northwind Traders',
  'Contoso',
  'Fabrikam',
  'Tailspin Toys',
  'Wingtip',
  'Adventure Works',
  'Litware',
  'Proseware',
  'Lucerne',
  'Alpine Ski House',
  'Coho Winery',
  'Margie Travel',
  'Trey Research',
  'Fourth Coffee',
  'Blue Yonder',
  'Woodgrove',
  'Relecloud',
  'VanArsdel',
  'Southridge',
  'Humongous',
  'Consolidated Messenger',
  'Nod Publishers',
  'Wide World Importers',
  'Graphic Design Institute',
  'Lamna Healthcare',
  'Fincher',
  'Bellows',
  'Datum',
  'Tessera',
  'Orbit',
]
const suffixes = [
  '',
  ' EMEA',
  ' APAC',
  ' Americas',
  ' Labs',
  ' Logistics',
  ' Retail',
  ' Cloud',
]

function generatedRows(count) {
  const out = []
  for (let i = 0; i < count; i++) {
    const org = `${stems[i % stems.length]}${suffixes[Math.floor(i / stems.length) % suffixes.length]}`
    const roll = (i * 7919) % 100
    const status =
      roll < 46
        ? 'Qualification'
        : roll < 70
          ? 'Negotiation'
          : roll < 85
            ? 'Ready to Close'
            : 'Won'
    out.push([
      100 + i,
      org,
      12000 + ((i * 7919) % 190) * 1000,
      ownerKeys[i % ownerKeys.length],
      dayjs(NOW)
        .add(10 + ((i * 13) % 160), 'day')
        .format('YYYY-MM-DD'),
      sources[i % sources.length],
      status,
      `${firstNames[i % 10]} ${lastNames[(i * 3) % 10]}`,
      'Head of Operations',
      industries[i % industries.length],
      employeeBands[i % employeeBands.length],
      status === 'Won' ? 100 : 10 + ((i * 7) % 8) * 10,
      status === 'Won' ? '' : 'Follow up on the proposal',
      30 + i * 37,
    ])
  }
  return out
}

const baseDeals = () => rows.map(fromRow)

// Extra tasks and notes for the rich deal, so the Many items and Long text
// states reach the Tasks and Notes tabs.
const taskSeeds = [
  [
    'Send the security questionnaire answers',
    'Twelve answers are still with the platform team.',
  ],
  [
    'Schedule the Hamilton plant walkthrough',
    'Mei Tanaka will host. Two hours on site.',
  ],
  ['Share the audit log add-on datasheet', ''],
  [
    'Confirm the SSO provider with Oliver',
    'Acme uses Okta in two plants and Azure AD in the third.',
  ],
  ['Draft the three-year pricing options', ''],
  [
    'Ask Dana for the budget owner',
    'Her note says the CFO signs above $ 1,00,000.',
  ],
  ['Request a reference call with a manufacturing customer', ''],
  ['Send the data processing addendum', 'Legal wants the EU clauses marked.'],
  ['Update the forecast for Q1', ''],
  [
    'Book the kickoff with the implementation team',
    'Hold two weeks after signature.',
  ],
  [
    'Prepare the single-invoice proposal',
    'Dana wants one invoice across the three plants.',
  ],
  ['Review the redlines from legal', ''],
  [
    'Collect the signed order form',
    'Three signatures: Dana, the CFO and legal.',
  ],
  ['Introduce the support lead to Frank', ''],
  ['Confirm the seat count per plant', 'Hamilton 120, Dayton 80, Austin 50.'],
  ['Send the onboarding timeline', ''],
  [
    'Check the invoice currency with finance',
    'Acme pays in USD from the Dayton entity.',
  ],
  ['Log the competitor comparison', ''],
  ['Follow up on the legal review', 'No reply since Monday.'],
]
const noteSeeds = [
  [
    'Security review at Acme',
    'Their IT team reviews every vendor against a 38-question list. Answers go to Oliver Grant.',
  ],
  [
    'Budget and signatories',
    'Budget sits with the plant operations lead. Above $ 1,00,000 the CFO and legal sign.',
  ],
  [
    'Hamilton plant requirements',
    'Needs shift-level dashboards and an audit log kept for seven years.',
  ],
  [
    'Call with Frank, 9 Dec',
    'He confirmed procurement takes three to four weeks and asked for the order form early.',
  ],
  [
    'Competitor in the room',
    'Dana mentioned a legacy vendor on a 2-year contract that ends in March.',
  ],
  [
    'SSO notes',
    'Okta in Hamilton and Dayton, Azure AD in Austin. Both through SAML.',
  ],
  [
    'Discount approval',
    'Priya approved 10% on the 3-year term. Keep it verbal until legal is through.',
  ],
  [
    'Invoice preferences',
    'One invoice, net 45, with a plant breakdown on page two.',
  ],
  [
    'Implementation risks',
    'The Austin plant migrates last. Their data export has no API.',
  ],
  [
    'Legal contact',
    'Ruth Powers handles contracts and replies within two days.',
  ],
  ['Reference customers', 'Two manufacturing customers agreed to take a call.'],
  [
    'Pricing objections',
    'The Hamilton tier was above budget, so the 250-seat option was the fix.',
  ],
  [
    'Next quarter plans',
    'Acme wants to add a fourth plant in the second half of 2027.',
  ],
  [
    'Kickoff attendees',
    'Dana, Frank, Mei Tanaka and the three plant managers.',
  ],
]
const taskStatusOf = (i) =>
  i % 5 === 4 ? 'Done' : i % 4 === 1 ? 'In Progress' : 'Todo'
const manyTasks = () =>
  taskSeeds.map(([title, description], i) => ({
    id: `t${i + 6}`,
    title,
    description,
    status: taskStatusOf(i),
    priority: ['High', 'Medium', 'Low'][i % 3],
    due:
      i % 7 === 6
        ? ''
        : NOW.add(((i * 3) % 21) - 4, 'day').format('YYYY-MM-DD'),
    assignee: ownerNameAt(i),
  }))
const ownerNameAt = (i) => owners[ownerKeys[i % ownerKeys.length]].name
const manyNotes = () =>
  noteSeeds.map(([title, content], i) => ({
    id: `n${i + 3}`,
    title,
    content,
    author: ownerNameAt(i + 1),
    time: `${i + 3}d ago`,
  }))
const longTask = {
  id: 't-long',
  title:
    "Reconcile the revised three-plant licence quote with the procurement team's budget sheet, the legal review of the order form and the 10% discount on the three-year term before Friday",
  description:
    "Dana's budget sheet lists the Hamilton licence tier above what was budgeted. Check every line against the 250-seat option, the audit log add-on and the three-year term, then send one reconciled document to Dana, Frank and the legal team so nobody works from an older version.",
  status: 'In Progress',
  priority: 'High',
  due: '2026-12-12',
  assignee: 'Priya Nair',
}
const longNote = {
  id: 'n-long',
  title:
    'Procurement, legal and budget: everything agreed with Acme across the demo call, the two follow-ups and the pricing review',
  content:
    'Dana confirmed that the Hamilton licence tier is above what was budgeted and asked for the 250-seat option on a three-year term.\n\nFrank runs procurement and replies within a day. Three signatures are needed above $ 1,00,000: Dana, the CFO and legal. Legal usually takes a week and comes back with redlines on the data processing addendum, liability caps and the audit log retention period.\n\nPriya approved a 10% discount on the three-year term. It stays verbal until legal is through, so nothing about it goes into email.\n\nOpen points: the single invoice across three plants, the SSO provider for the Austin plant, and a reference call with a manufacturing customer before the order form goes out.',
  author: 'Priya Nair',
  time: '1d ago',
}

export function buildDataset(kind) {
  if (kind === 'First use') return []
  if (kind === 'Many items')
    return [...rows, ...generatedRows(215)].map(fromRow).map((d) =>
      d.id === RICH_ID
        ? {
            ...d,
            tasks: [...d.tasks, ...manyTasks()],
            notes: [...d.notes, ...manyNotes()],
          }
        : d,
    )
  if (kind === 'Long text')
    return baseDeals().map((d) =>
      d.id === RICH_ID
        ? {
            ...d,
            org: longOrg,
            website: 'acme-industrial-supplies.example',
            tasks: [longTask, ...d.tasks],
            notes: [longNote, ...d.notes],
          }
        : d.id === 1
          ? { ...d, org: longOrgTwo }
          : d,
    )
  return baseDeals()
}

export const deals = reactive(baseDeals())
export const dealById = (id) => deals.find((d) => d.id === id)
export const primaryOf = (d) =>
  d.contacts.find((c) => c.primary) ?? d.contacts[0]

// The board's columns hold the same deal objects, in the order the cards sit.
export const board = reactive(
  stages.map((s) => ({ status: s.status, theme: s.theme, deals: [] })),
)
export function rebuildBoard() {
  for (const col of board)
    col.deals = deals.filter((d) => d.status === col.status)
}
rebuildBoard()

export function loadDataset(kind) {
  deals.splice(0, deals.length, ...buildDataset(kind))
  rebuildBoard()
  list.selection = []
}

// ---------------------------------------------------------------------------
// Changing a deal
// ---------------------------------------------------------------------------
let seq = 0
const nextId = (d) => `${d.id}-new-${seq++}`
const touch = (d) => (d.modifiedMin = 0)
export function logEvent(
  d,
  { type, to = '', from = '', label = '', actor = me },
) {
  d.timeline.push({
    id: nextId(d),
    type,
    actor,
    time: 'Just now',
    to,
    from,
    label,
  })
  touch(d)
}
export function sendEmail(d, html, subject) {
  const body = trimHtml(html)
  if (!body) return
  d.timeline.push({
    id: nextId(d),
    type: 'email',
    from: me,
    email: 'evan@brightloom.io',
    to: primaryOf(d)?.email ?? '',
    cc: [],
    time: 'Just now',
    subject: subject.trim(),
    html: asHtml(body),
    attachments: [],
  })
  touch(d)
}
export function addComment(d, html) {
  const body = trimHtml(html)
  if (!body) return
  d.timeline.push({
    id: nextId(d),
    type: 'comment',
    actor: me,
    time: 'Just now',
    html: asHtml(body),
  })
  touch(d)
}
export function addTask(d, title, assignee = me, extra = {}) {
  const text = title.trim()
  if (!text) return
  d.tasks.push({
    id: nextId(d),
    title: text,
    description: '',
    status: 'Todo',
    priority: 'Medium',
    due: NOW.add(3, 'day').format('YYYY-MM-DD'),
    assignee,
    ...extra,
  })
  logEvent(d, { type: 'task', to: text })
}
export function addNote(d, title, content) {
  const text = title.trim()
  if (!text) return
  d.notes.unshift({
    id: nextId(d),
    title: text,
    content: content.trim(),
    author: me,
    time: 'Just now',
  })
  logEvent(d, { type: 'note', to: text })
}
function moveToStage(d, status) {
  const src = board.find((c) => c.status === d.status)
  const i = src ? src.deals.indexOf(d) : -1
  if (i > -1) src.deals.splice(i, 1)
  d.status = status
  board.find((c) => c.status === status)?.deals.unshift(d)
}
export function setStatus(d, status) {
  if (status === d.status) return
  const from = d.status
  moveToStage(d, status)
  logEvent(d, { type: 'status', to: status, from })
}
export function setOwner(d, key) {
  if (key === d.owner) return
  const from = owners[d.owner]?.name ?? ''
  d.owner = key
  logEvent(d, { type: 'assigned', from, to: owners[key].name })
}
export function setField(d, key, label, value, show = (v) => String(v ?? '')) {
  const old = d[key]
  if (old === value) return
  d[key] = value
  logEvent(d, {
    type: 'field',
    label,
    from: show(old),
    to: show(value) || 'empty',
  })
}
export function setPrimary(d, id) {
  for (const c of d.contacts) c.primary = c.id === id
}
export function removeContact(d, id) {
  const i = d.contacts.findIndex((c) => c.id === id)
  if (i === -1) return
  const wasPrimary = d.contacts[i].primary
  d.contacts.splice(i, 1)
  if (wasPrimary && d.contacts[0]) d.contacts[0].primary = true
}
export function addContact(d, person) {
  d.contacts.push({ ...person, id: nextId(d), primary: !d.contacts.length })
  logEvent(d, { type: 'contact', to: person.name })
}
export const contactPool = [
  {
    name: 'Sunita Rao',
    designation: 'Finance Controller',
    email: 'sunita@acme.com',
    phone: '+1 415 555 0142',
  },
  {
    name: 'Oliver Grant',
    designation: 'IT Director',
    email: 'oliver@acme.com',
    phone: '+1 415 555 0177',
  },
  {
    name: 'Mei Tanaka',
    designation: 'Plant Manager',
    email: 'mei@acme.com',
    phone: '+1 415 555 0163',
  },
]
export function setStatusOf(ids, status) {
  for (const id of ids) {
    const d = dealById(Number(id))
    if (d) setStatus(d, status)
  }
}
export function setOwnerOf(ids, key) {
  for (const id of ids) {
    const d = dealById(Number(id))
    if (d) setOwner(d, key)
  }
}
export function removeDeal(id) {
  const i = deals.findIndex((d) => d.id === id)
  if (i > -1) deals.splice(i, 1)
  rebuildBoard()
  list.selection = list.selection.filter((v) => v !== String(id))
}
export function createDeal({ org, amount, status }) {
  const id = Math.max(0, ...deals.map((d) => d.id)) + 1
  const slug = slugOf(org) || 'org'
  const d = {
    id,
    org: org.trim(),
    amount: Number(amount) || 0,
    owner: ownerKeyOf(me),
    close: NOW.add(45, 'day').format('YYYY-MM-DD'),
    tag: 'Inbound',
    status,
    industry: '',
    employees: '',
    probability: 10,
    nextStep: '',
    modifiedMin: 0,
    territory: '',
    revenue: 0,
    website: `${slug}.com`,
    contacts: [],
    tasks: [],
    notes: [],
    timeline: [{ id: `${id}-0`, ...ev('created', me, 'Just now') }],
  }
  deals.unshift(d)
  rebuildBoard()
  return id
}

// ---------------------------------------------------------------------------
// The list's shared state: view, filters, order, selection. The board, the
// list and the deal page's prev/next all read it, so "next" follows where you
// came from.
// ---------------------------------------------------------------------------
export const list = reactive({
  view: 'Board',
  filters: { status: '', owner: '', source: '' },
  search: '',
  sort: 'modified',
  selection: [],
  // Where the open deal was opened from: 'Board', 'List' or '' (a link).
  origin: '',
})
// The demo state the data was last shaped for.
export const session = { state: '' }
// `focus`: a counter a contact's menu or an email's Reply bumps to open the composer.
export const ui = reactive({ focus: 0 })

export const filterFields = {
  status: 'Status',
  owner: 'Owner',
  source: 'Source',
}
export const filterKeys = Object.keys(filterFields)
export const filterValues = {
  status: statuses,
  owner: ownerKeys.map((k) => owners[k].name),
  source: sources,
}
export const filterIcon = {
  status: 'lucide-circle-dot',
  owner: 'lucide-user',
  source: 'lucide-tag',
}
export const activeFilters = computed(() =>
  filterKeys.filter((k) => list.filters[k]),
)
export function clearFilters() {
  for (const k of filterKeys) list.filters[k] = ''
  list.search = ''
}

export const sorts = [
  { label: 'Last modified', value: 'modified' },
  { label: 'Amount', value: 'amount' },
  { label: 'Close date', value: 'close' },
]
const comparators = {
  modified: (a, b) => a.modifiedMin - b.modifiedMin,
  amount: (a, b) => b.amount - a.amount,
  close: (a, b) => a.close.localeCompare(b.close),
}
export const shown = computed(() => {
  const f = list.filters
  const q = list.search.trim().toLowerCase()
  return deals
    .filter(
      (d) =>
        (!q ||
          `${d.org} ${primaryOf(d)?.name ?? ''} ${owners[d.owner].name}`
            .toLowerCase()
            .includes(q)) &&
        (!f.status || d.status === f.status) &&
        (!f.owner || owners[d.owner].name === f.owner) &&
        (!f.source || d.tag === f.source),
    )
    .sort(comparators[list.sort])
})
// The order prev/next walks: the board's reading order, or the list as shown.
export const navIds = computed(() =>
  list.origin === 'Board'
    ? board.flatMap((c) => c.deals.map((d) => d.id))
    : shown.value.map((d) => d.id),
)

// Why the list is empty, or null when it isn't.
export const emptyKind = computed(() => {
  if (!deals.length) return 'First use'
  if (!shown.value.length) return 'No results'
  return null
})
