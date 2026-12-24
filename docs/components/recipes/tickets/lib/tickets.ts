import { computed, reactive } from 'vue'
import dayjs from 'dayjs'

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------
export const me = 'Rhea Kapoor'
export const agents = [
  { name: 'Rhea Kapoor' },
  { name: 'Priya Nair' },
  { name: 'Sam Rivera' },
  { name: 'Ana Costa' },
  { name: 'Leo Park' },
  { name: 'Mara Singh' },
]
// No photos: every avatar shows initials, so nothing loads from a third-party
// host. Give an agent an `image` to show a photo.
export const imageOf = (name) => agents.find((a) => a.name === name)?.image

// ---------------------------------------------------------------------------
// Vocabulary
// ---------------------------------------------------------------------------
export const statuses = ['Open', 'Replied', 'Paused', 'Resolved', 'Closed']
export const statusDot = {
  Open: 'bg-surface-blue-7',
  Replied: 'bg-surface-gray-7',
  Paused: 'bg-surface-gray-5',
  Resolved: 'bg-surface-green-7',
  Closed: 'bg-surface-gray-4',
}
export const statusIcon = {
  Open: 'lucide-circle-dot',
  Replied: 'lucide-reply',
  Paused: 'lucide-circle-pause',
  Resolved: 'lucide-circle-check',
  Closed: 'lucide-circle-x',
}

export const priorities = ['Urgent', 'High', 'Medium', 'Low']
export const priorityRank = { Urgent: 0, High: 1, Medium: 2, Low: 3 }

export const teams = ['Billing', 'Product', 'Onboarding']
export const teamIcon = {
  Billing: 'lucide-receipt',
  Product: 'lucide-box',
  Onboarding: 'lucide-rocket',
}
export const types = ['Question', 'Problem', 'Incident', 'Feature request']
export const tagOptions = [
  'vip',
  'dns',
  'refund',
  'bug',
  'outage',
  'billing-dispute',
]

// A fixed "now", so every deadline reads the same on every visit.
export const NOW = dayjs('2026-12-11T10:30:00')

// ---------------------------------------------------------------------------
// Time and SLA
// ---------------------------------------------------------------------------
export function span(minutes) {
  if (minutes < 60) return `${minutes}m`
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h`
  return `${Math.floor(minutes / 1440)}d`
}
export const ago = (minutes) => (minutes < 1 ? 'Just now' : span(minutes))

export const isOpenStatus = (t) =>
  ['Open', 'Replied', 'Paused'].includes(t.status)
export const isDone = (t) => t.status === 'Resolved' || t.status === 'Closed'
export const clockRuns = (t) => t.status === 'Open' || t.status === 'Replied'

// The next deadline that is still pending, in minutes from now (negative: late).
export const nextDue = (t) => (t.frMet ? t.resDue : Math.min(t.frDue, t.resDue))

const slaThemes = ['gray', 'amber', 'red']
// One badge for the next deadline: gray, amber under 4 hours, red when late,
// "Paused" while waiting on the customer, nothing once resolved.
export function slaOf(t) {
  if (isDone(t)) return null
  if (t.status === 'Paused')
    return { label: 'Paused', theme: 'gray', icon: 'lucide-pause' }
  const m = nextDue(t)
  if (m < 0)
    return {
      label: `Overdue ${span(-m)}`,
      theme: slaThemes[2],
      icon: 'lucide-triangle-alert',
    }
  return {
    label: `Due ${span(m)}`,
    theme: m < 240 ? slaThemes[1] : slaThemes[0],
    icon: 'lucide-clock',
  }
}

export const exactTime = (minutes) =>
  NOW.add(minutes, 'minute').format('ddd D MMM, h:mm A')

const policies = {
  Urgent: { first: '1 hour', resolve: '4 hours' },
  High: { first: '4 hours', resolve: '1 day' },
  Medium: { first: '8 hours', resolve: '2 days' },
  Low: { first: '1 day', resolve: '5 days' },
}
export const policyOf = (t) => ({
  name: 'Priority support',
  ...policies[t.priority],
})

export const slaToneClass = {
  met: 'text-ink-gray-5',
  pending: 'text-ink-gray-5',
  soon: 'text-ink-amber-6',
  breached: 'text-ink-red-5',
  paused: 'text-ink-gray-4',
}
function pendingRow(minutes) {
  if (minutes < 0)
    return { text: `Overdue ${span(-minutes)}`, tone: 'breached', minutes }
  return {
    text: `Due ${span(minutes)}`,
    tone: minutes < 240 ? 'soon' : 'pending',
    minutes,
  }
}
// How long a done ticket took to resolve.
const resolvedIn = {
  1030: '1d 4h',
  1029: '6h 12m',
  1028: '2d 1h',
  1027: '3d 2h',
  1023: '1d 9h',
}
export function slaRows(t) {
  const first = t.frMet
    ? { text: t.frMet, tone: 'met', minutes: null }
    : pendingRow(t.frDue)
  let resolution
  if (isDone(t))
    resolution = {
      text: resolvedIn[(t.id % 1000) + 1000] ?? '4h',
      tone: 'met',
      minutes: null,
    }
  else if (t.status === 'Paused')
    resolution = { text: 'Paused', tone: 'paused', minutes: null }
  else resolution = pendingRow(t.resDue)
  return { first, resolution }
}

// ---------------------------------------------------------------------------
// Motion, declared once so everything that opens shares one curve (ease-out
// quint: fast start, long settle; never ease-in). They are inline styles, not
// Tailwind classes, because the curve is written once and reused. `fold` goes on
// a `grid` wrapper whose only child is `min-h-0 overflow-hidden`: the row runs
// 0fr to 1fr, so the real height animates. Reduced motion keeps only a short
// fade.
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
// Conversation items: `email` (customer or agent), `comment` (internal) and
// events. Bodies are HTML, what the editor speaks.
// ---------------------------------------------------------------------------
const ev = (type, actor, time, to = '', from = '') => ({
  type,
  actor,
  time,
  to,
  from,
})
const mail = (from, email, to, time, html, attachments = [], cc = []) => ({
  type: 'email',
  from,
  email,
  to,
  cc,
  time,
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
      return line('opened the ticket via', e.to)
    case 'status':
      return line('changed the status to', e.to)
    case 'priority':
      return e.from
        ? change('changed the priority from')
        : line('changed the priority to', e.to)
    case 'assigned':
      return line('assigned', e.to)
    case 'team':
      return e.from ? change('moved it from') : line('moved it to', e.to)
    case 'sla':
      return line(e.to)
    case 'merged':
      return line('merged', e.to, { tail: 'into this ticket' })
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
// Fixtures: 24 tickets
// ---------------------------------------------------------------------------
const people = {
  elena: ['Elena Marsh', 'elena@acme.com', 'Acme'],
  marcus: ['Marcus Lee', 'marcus@globex.com', 'Globex'],
  dana: ['Dana Whitfield', 'dana@initech.com', 'Initech'],
  tomas: ['Tomás Ortega', 'tomas@hooli.com', 'Hooli'],
  priyanka: ['Priyanka Rao', 'priyanka@umbrellalabs.com', 'Umbrella Labs'],
  jonas: ['Jonas Weber', 'jonas@wayne.com', 'Wayne Enterprises'],
  sofia: ['Sofia Alvarez', 'sofia@soylent.com', 'Soylent'],
  kwame: ['Kwame Mensah', 'kwame@cyberdyne.com', 'Cyberdyne'],
  hannah: ['Hannah Cho', 'hannah@tyrell.com', 'Tyrell Corp'],
  oliver: ['Oliver Grant', 'oliver@massivedynamic.com', 'Massive Dynamic'],
  aiko: ['Aiko Tanaka', 'aiko@wonka.com', 'Wonka Industries'],
  ben: ['Ben Carter', 'ben@oscorp.com', 'Oscorp'],
  lucia: ['Lucia Rossi', 'lucia@piedpiper.com', 'Pied Piper'],
  noah: ['Noah Fischer', 'noah@gringotts.com', 'Gringotts'],
  zara: ['Zara Khan', 'zara@stark.com', 'Stark Industries'],
  ravi: ['Ravi Menon', 'ravi@nakatomi.com', 'Nakatomi'],
}
const contactOf = (key) => {
  const [name, email, company] = people[key]
  return { name, email, company }
}

const longBilling =
  'Our finance team needs a consolidated export of every invoice, credit note and payment receipt issued between April 2023 and today, grouped by subsidiary, with tax breakdowns per line item, in both CSV and PDF'
const longSync =
  'Intermittent 502 errors when the mobile app syncs more than 500 records after the nightly maintenance window, only on Android 14 devices connected over the corporate VPN'
export const longIds = [1022, 1021]

function opening(t) {
  const first = t.contact.name.split(' ')[0]
  return [
    ev('created', t.contact.name, `${ago(t.updatedMin + 90)} ago`, 'Email'),
    mail(
      t.contact.name,
      t.contact.email,
      'support@fernwood.io',
      `${ago(t.updatedMin + 90)} ago`,
      `<p>Hi Fernwood team,</p><p>${t.subject}. We noticed it earlier today and it is getting in the way of our work. Could someone take a look?</p><p>Thanks,<br>${first}</p>`,
    ),
    ...(t.assignee
      ? [
          ev(
            'assigned',
            'Priya Nair',
            `${ago(t.updatedMin + 60)} ago`,
            t.assignee,
          ),
        ]
      : []),
  ]
}

const conversations = {
  1042: [
    ev('created', 'Elena Marsh', '3h ago', 'Email'),
    mail(
      'Elena Marsh',
      'elena@acme.com',
      'support@fernwood.io',
      '3h ago',
      '<p>Hi Fernwood team,</p><p>Our custom domain <strong>shop.acme.com</strong> has pointed at our site for two days, but visitors still get a certificate warning. The CNAME is set (screenshot attached). This is blocking our launch tomorrow morning, so anything you can do today would be a huge help.</p><p>The certificate page is at https://dashboard.acme.com/settings/domains/shop-acme-com/certificates/pending?session=3f9a1c2e7b8d4a6f9e0c1b2a3d4e5f60718293a4b5c6d7e8f90</p><p>Thanks,<br>Elena</p>',
      [{ name: 'dns-settings.png', size: '184 KB' }],
    ),
    ev('assigned', 'Priya Nair', '2h ago', 'Rhea Kapoor'),
    ev('priority', 'Priya Nair', '2h ago', 'Urgent', 'High'),
    ev('team', 'Priya Nair', '2h ago', 'Product', 'Billing'),
    mail(
      'Rhea Kapoor',
      'support@fernwood.io',
      'elena@acme.com',
      '2h ago',
      '<p>Hi Elena,</p><p>Thanks for the screenshot, the CNAME looks right to me. Could you check whether there is a <strong>CAA record</strong> on acme.com? One that does not list our certificate authority would block issuance.</p><p>I am looking at the certificate job on our side in the meantime.</p><p>Rhea</p>',
    ),
    ev('sla', '', '2h ago', 'First response met in 12m'),
    ev('status', 'Rhea Kapoor', '2h ago', 'Replied'),
    mail(
      'Elena Marsh',
      'elena@acme.com',
      'support@fernwood.io',
      '1h ago',
      '<p>Checked. There is no CAA record on the domain at all, so that is not it. The certificate page in the dashboard still says <em>pending</em>.</p><p>Elena</p>',
    ),
    ev('status', 'Elena Marsh', '1h ago', 'Open'),
    note(
      'Rhea Kapoor',
      '50m ago',
      '<p><a href="#">@Priya Nair</a> can you check whether the certificate job for acme.com is stuck? The challenge looks like it is failing on the www record.</p>',
    ),
    note(
      'Priya Nair',
      '35m ago',
      '<p>Found it. The challenge hit a stale A record left over from the old host. Clearing it and re-running now, should be live in a few minutes.</p>',
    ),
  ],
  1038: [
    ev('created', 'Jonas Weber', '1h ago', 'Email'),
    mail(
      'Jonas Weber',
      'jonas@wayne.com',
      'support@fernwood.io',
      '1h ago',
      '<p>Hello,</p><p>Since about 08:40 every card payment on our checkout returns an <strong>HTTP 500</strong>. Logs attached. We are losing orders right now, please treat this as urgent.</p><p>Jonas</p>',
      [{ name: 'checkout-500-logs.txt', size: '42 KB' }],
    ),
    ev('assigned', 'Leo Park', '55m ago', 'Rhea Kapoor'),
    ev('priority', 'Leo Park', '55m ago', 'Urgent', 'High'),
    mail(
      'Rhea Kapoor',
      'support@fernwood.io',
      'jonas@wayne.com',
      '50m ago',
      '<p>Hi Jonas,</p><p>We have seen the logs and escalated this to the payments team. I will update you within 30 minutes.</p><p>Rhea</p>',
      [],
      ['lucius@wayne.com'],
    ),
    ev('sla', '', '50m ago', 'First response met in 9m'),
    note(
      'Rhea Kapoor',
      '40m ago',
      '<p><a href="#">@Leo Park</a> the gateway is rejecting our new API key. Did the rotation from Tuesday reach the Wayne account?</p>',
    ),
    note(
      'Leo Park',
      '25m ago',
      '<p>It did not. I am pushing the key to their account now, then re-testing against their sandbox.</p>',
    ),
  ],
  1031: [
    ev('created', 'Ben Carter', '1d ago', 'Email'),
    mail(
      'Ben Carter',
      'ben@oscorp.com',
      'support@fernwood.io',
      '1d ago',
      '<p>Hi,</p><p>Our production site has been down since your last deploy this afternoon. We get a blank page and nothing in the console. Please advise.</p><p>Ben</p>',
    ),
    ev('assigned', 'Mara Singh', '1d ago', 'Rhea Kapoor'),
    ev('priority', 'Mara Singh', '1d ago', 'Urgent', 'High'),
    mail(
      'Rhea Kapoor',
      'support@fernwood.io',
      'ben@oscorp.com',
      '1d ago',
      '<p>Hi Ben,</p><p>Understood, we are looking at it now. Can you tell me which release you rolled out, and whether a rollback is possible on your side?</p><p>Rhea</p>',
    ),
    ev('sla', '', '1d ago', 'First response met in 3m'),
    ev('status', 'Rhea Kapoor', '1d ago', 'Replied'),
    mail(
      'Ben Carter',
      'ben@oscorp.com',
      'support@fernwood.io',
      '1d ago',
      '<p>Release 4.18. Rolling back is not possible, the migration already ran.</p>',
    ),
    note(
      'Rhea Kapoor',
      '1d ago',
      '<p><a href="#">@Sam Rivera</a> the 4.18 migration renamed a column the site template still reads. Can you ship a compatibility view tonight?</p>',
    ),
    note(
      'Sam Rivera',
      '1d ago',
      '<p>Yes. View is ready for review, I will deploy as soon as it is approved.</p>',
    ),
    mail(
      'Rhea Kapoor',
      'support@fernwood.io',
      'ben@oscorp.com',
      '1d ago',
      '<p>Hi Ben,</p><p>A fix is going out tonight. Please confirm the site loads once it is live and I will close this out.</p><p>Rhea</p>',
    ),
    ev('status', 'Rhea Kapoor', '1d ago', 'Replied'),
  ],
}

// A long thread: nine exchanges with a status change now and then, so a ticket
// shows what a busy conversation looks like.
const datasets = [
  'Q1',
  'Q2',
  'Q3',
  'Q4',
  'annual',
  'regional',
  'channel',
  'team',
  'audit',
]
conversations[1034] = [
  ev('created', 'Oliver Grant', '3d ago', 'Email'),
  ...datasets.flatMap((name, i) => [
    mail(
      'Oliver Grant',
      'oliver@massivedynamic.com',
      'support@fernwood.io',
      `${3 * (9 - i)}h ago`,
      `<p>The ${name} export still times out. It runs for about a minute and then the page shows an error.</p>`,
    ),
    ...(i % 3 === 1
      ? [ev('status', 'Oliver Grant', `${3 * (9 - i)}h ago`, 'Open')]
      : []),
    mail(
      'Leo Park',
      'support@fernwood.io',
      'oliver@massivedynamic.com',
      `${3 * (9 - i) - 1}h ago`,
      `<p>Thanks Oliver. I have raised the limit for the ${name} dataset, can you try once more?</p>`,
    ),
    ...(i % 3 === 1
      ? [ev('status', 'Leo Park', `${3 * (9 - i) - 1}h ago`, 'Replied')]
      : []),
  ]),
]

// [id, subject, contact, status, priority, team, type, assignee, frMet, frDue,
//  resDue, updatedMin, unread, tags]
const rows = [
  [
    1042,
    'Cannot connect custom domain to my site',
    'elena',
    'Open',
    'Urgent',
    'Product',
    'Problem',
    'Rhea Kapoor',
    '12m',
    0,
    215,
    35,
    true,
    ['dns', 'vip'],
  ],
  [
    1041,
    'Invoice shows wrong billing address',
    'marcus',
    'Replied',
    'High',
    'Billing',
    'Question',
    'Priya Nair',
    '6m',
    0,
    1500,
    45,
    false,
    [],
  ],
  [
    1040,
    'Webhook deliveries failing since yesterday',
    'dana',
    'Open',
    'High',
    'Product',
    'Incident',
    '',
    '',
    -20,
    60,
    120,
    true,
    ['bug'],
  ],
  [
    1039,
    'How do I export all my data?',
    'tomas',
    'Replied',
    'Medium',
    'Product',
    'Question',
    'Sam Rivera',
    '18m',
    0,
    2000,
    300,
    false,
    [],
  ],
  [
    1038,
    'Payment gateway returns 500 on checkout',
    'jonas',
    'Open',
    'Urgent',
    'Billing',
    'Incident',
    'Rhea Kapoor',
    '9m',
    0,
    95,
    25,
    true,
    ['outage'],
  ],
  [
    1037,
    'API rate limit hit unexpectedly',
    'sofia',
    'Replied',
    'High',
    'Product',
    'Problem',
    'Mara Singh',
    '11m',
    0,
    360,
    30,
    false,
    [],
  ],
  [
    1036,
    'Cannot invite new team members',
    'kwame',
    'Open',
    'Medium',
    'Onboarding',
    'Problem',
    '',
    '',
    -5,
    540,
    75,
    true,
    [],
  ],
  [
    1035,
    'Emails landing in the spam folder',
    'hannah',
    'Replied',
    'Medium',
    'Onboarding',
    'Question',
    'Sam Rivera',
    '24m',
    0,
    720,
    210,
    false,
    [],
  ],
  [
    1034,
    'Report export times out for large datasets',
    'oliver',
    'Replied',
    'High',
    'Product',
    'Problem',
    'Leo Park',
    '9m',
    0,
    240,
    260,
    false,
    ['bug'],
  ],
  [
    1033,
    'Typo in the onboarding welcome email',
    'aiko',
    'Open',
    'Low',
    'Onboarding',
    'Problem',
    'Mara Singh',
    '',
    2880,
    7200,
    480,
    false,
    [],
  ],
  [
    1032,
    'Two-factor authentication reset request',
    'priyanka',
    'Paused',
    'Medium',
    'Product',
    'Question',
    'Priya Nair',
    '14m',
    0,
    0,
    1440,
    false,
    [],
  ],
  [
    1031,
    'Production site down after last deploy',
    'ben',
    'Replied',
    'Urgent',
    'Product',
    'Incident',
    'Rhea Kapoor',
    '3m',
    0,
    -40,
    1500,
    false,
    ['outage'],
  ],
  [
    1030,
    'Feature request: dark mode for the portal',
    'lucia',
    'Resolved',
    'Low',
    'Product',
    'Feature request',
    'Ana Costa',
    '32m',
    0,
    0,
    2880,
    false,
    [],
  ],
  [
    1029,
    'Refund not reflected on my statement',
    'noah',
    'Resolved',
    'Medium',
    'Billing',
    'Question',
    'Ana Costa',
    '19m',
    0,
    0,
    3600,
    false,
    ['refund'],
  ],
  [
    1028,
    'SSO login loops back to the sign-in page',
    'zara',
    'Closed',
    'Urgent',
    'Product',
    'Problem',
    'Sam Rivera',
    '52m',
    0,
    0,
    4320,
    false,
    [],
  ],
  [
    1027,
    'Update company logo on generated invoices',
    'ravi',
    'Closed',
    'Low',
    'Billing',
    'Question',
    'Leo Park',
    '41m',
    0,
    0,
    5760,
    false,
    [],
  ],
  [
    1026,
    'Add two more seats to our plan',
    'elena',
    'Open',
    'Medium',
    'Billing',
    'Question',
    'Priya Nair',
    '',
    240,
    1100,
    180,
    true,
    [],
  ],
  [
    1025,
    'Credit note needed for the October invoice',
    'marcus',
    'Replied',
    'Medium',
    'Billing',
    'Question',
    'Priya Nair',
    '27m',
    0,
    1900,
    600,
    false,
    ['billing-dispute'],
  ],
  [
    1024,
    'Onboarding call: reschedule for next week',
    'elena',
    'Paused',
    'Low',
    'Onboarding',
    'Question',
    'Rhea Kapoor',
    '1h',
    0,
    0,
    2100,
    false,
    [],
  ],
  [
    1023,
    'SSL certificate shows as invalid on www',
    'elena',
    'Resolved',
    'High',
    'Product',
    'Problem',
    'Rhea Kapoor',
    '22m',
    0,
    0,
    10080,
    false,
    ['dns'],
  ],
  [
    1022,
    longBilling,
    'dana',
    'Open',
    'Medium',
    'Billing',
    'Question',
    '',
    '',
    300,
    1300,
    150,
    true,
    [],
  ],
  [
    1021,
    longSync,
    'sofia',
    'Open',
    'High',
    'Product',
    'Problem',
    'Mara Singh',
    '',
    180,
    900,
    95,
    false,
    ['bug'],
  ],
  [
    1020,
    'Webhook signing secret rotated, need the new value',
    'jonas',
    'Open',
    'High',
    'Product',
    'Question',
    'Rhea Kapoor',
    '',
    70,
    400,
    55,
    true,
    [],
  ],
  [
    1019,
    'Sandbox environment keeps resetting',
    'hannah',
    'Open',
    'Medium',
    'Product',
    'Problem',
    '',
    '',
    90,
    960,
    20,
    true,
    [],
  ],
]

function fromRow(r) {
  const [
    id,
    subject,
    who,
    status,
    priority,
    team,
    type,
    assignee,
    frMet,
    frDue,
    resDue,
    updatedMin,
    unread,
    tags,
  ] = r
  const t = {
    id,
    subject,
    contact: contactOf(who),
    via: 'Email',
    status,
    priority,
    team,
    type,
    assignee,
    tags,
    frMet,
    frDue,
    resDue,
    updatedMin,
    unread,
  }
  const items = conversations[id] ?? opening(t)
  t.conversation = items.map((item, i) => ({ ...item, id: `${id}-${i}` }))
  return t
}

const baseTickets = () => rows.map(fromRow)

const copyOf = (t, k) => ({
  ...JSON.parse(JSON.stringify(t)),
  id: t.id + k * 1000,
})

// The demo states reshape the data the list shows.
export function buildDataset(kind) {
  const base = baseTickets()
  if (kind === 'First use') return []
  if (kind === 'Many items') {
    const out = []
    for (let k = 0; k < 10; k++)
      out.push(...base.map((t) => (k ? copyOf(t, k) : t)))
    return out
  }
  if (kind === 'Breaching') {
    let n = 0
    return base.map((t) => {
      if (!clockRuns(t) || n >= 9) return t
      n++
      return {
        ...t,
        frMet: '',
        frDue: -(15 + n * 12),
        resDue: n % 2 ? -(30 + n * 9) : 45 + n * 10,
      }
    })
  }
  if (kind === 'Long text') {
    return base.map((t) =>
      longIds.includes(t.id) ? { ...t, frMet: '', frDue: -40, resDue: 20 } : t,
    )
  }
  return base
}

export const tickets = reactive(baseTickets())
export const ticketById = (id) => tickets.find((t) => t.id === id)

export function loadDataset(kind) {
  tickets.splice(0, tickets.length, ...buildDataset(kind))
  list.selection = []
}

// ---------------------------------------------------------------------------
// Changing a ticket
// ---------------------------------------------------------------------------
let seq = 0
const nextId = (t) => `${t.id}-new-${seq++}`
function touch(t) {
  t.updatedMin = 0
}
export function logEvent(t, type, to = '', actor = me, from = '') {
  t.conversation.push({
    id: nextId(t),
    type,
    actor,
    time: 'Just now',
    to,
    from,
  })
  touch(t)
}
export function sendReply(t, html) {
  const body = trimHtml(html)
  if (!body) return
  t.conversation.push({
    id: nextId(t),
    type: 'email',
    from: me,
    email: 'support@fernwood.io',
    to: t.contact.email,
    cc: [],
    time: 'Just now',
    html: asHtml(body),
    attachments: [],
  })
  if (!t.frMet) {
    t.frMet = span(Math.max(1, 40 - t.frDue))
    logEvent(t, 'sla', `First response met in ${t.frMet}`, '')
  }
  if (t.status !== 'Replied') setStatus(t, 'Replied')
  touch(t)
}
export function addInternalNote(t, html) {
  const body = trimHtml(html)
  if (!body) return
  t.conversation.push({
    id: nextId(t),
    type: 'comment',
    actor: me,
    time: 'Just now',
    html: asHtml(body),
  })
  touch(t)
}
export function setStatus(t, status) {
  if (status === t.status) return
  t.status = status
  logEvent(t, 'status', status)
}
export function setPriority(t, priority) {
  if (priority === t.priority) return
  const from = t.priority
  t.priority = priority
  logEvent(t, 'priority', priority, me, from)
}
export function setTeam(t, team) {
  if (team === t.team) return
  const from = t.team
  t.team = team
  logEvent(t, 'team', team, me, from)
}
export function assignTo(t, name) {
  if (name === t.assignee) return
  t.assignee = name
  if (name) logEvent(t, 'assigned', name)
  else touch(t)
}
export function setStatusOf(ids, status) {
  for (const id of ids) {
    const t = ticketById(Number(id))
    if (t) setStatus(t, status)
  }
}
export function assignAll(ids, name) {
  for (const id of ids) {
    const t = ticketById(Number(id))
    if (t) assignTo(t, name)
  }
}
export function removeTicket(id) {
  const i = tickets.findIndex((t) => t.id === id)
  if (i > -1) tickets.splice(i, 1)
  list.selection = list.selection.filter((v) => v !== String(id))
}
export function mergeTicket(fromId, intoId) {
  const into = ticketById(intoId)
  if (!into) return
  logEvent(into, 'merged', `#${fromId}`)
  removeTicket(fromId)
}
export const otherTickets = (t) =>
  tickets.filter((x) => x.contact.email === t.contact.email && x.id !== t.id)

export function createTicket(fields) {
  const email = fields.email.trim()
  const local = email.split('@')[0] || 'customer'
  const domain = (email.split('@')[1] || 'example.com').split('.')[0]
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
  const known = tickets.find((t) => t.contact.email === email)
  const policy = {
    Urgent: [60, 240],
    High: [240, 1440],
    Medium: [480, 2880],
    Low: [1440, 7200],
  }[fields.priority]
  const id = Math.max(1000, ...tickets.map((t) => t.id)) + 1
  const t = {
    id,
    subject: fields.subject.trim(),
    contact: known?.contact ?? {
      name: cap(local),
      email,
      company: cap(domain),
    },
    via: 'Portal',
    status: 'Open',
    priority: fields.priority,
    team: fields.team,
    type: 'Question',
    assignee: '',
    tags: [],
    frMet: '',
    frDue: policy[0],
    resDue: policy[1],
    updatedMin: 0,
    unread: true,
    conversation: [],
  }
  const body = (fields.description || '')
    .trim()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
  t.conversation = [
    { id: `${id}-0`, ...ev('created', t.contact.name, 'Just now', 'Portal') },
    ...(body
      ? [
          {
            id: `${id}-1`,
            ...mail(
              t.contact.name,
              email,
              'support@fernwood.io',
              'Just now',
              `<p>${body}</p>`,
            ),
          },
        ]
      : []),
  ]
  tickets.unshift(t)
  return id
}

// ---------------------------------------------------------------------------
// The list's shared state: view, filters, order, selection. Every list reads
// it, and so does the ticket page's prev/next, so "3 of 24" follows the list
// you came from.
// ---------------------------------------------------------------------------
export const list = reactive({
  view: 'All open',
  filters: { status: '', priority: '', team: '', assignee: '' },
  search: '',
  sort: 'due',
  selection: [],
  // The row J/K continue from; drawn while `keyboard` is true.
  active: '',
  keyboard: false,
  // Where the open ticket was opened from: 'list', 'search' or '' (a link).
  origin: '',
  recent: [],
})
// The demo state the data was last shaped for.
export const session = { state: '' }
// `focus`: a counter a message's menu bumps to open the composer.
export const ui = reactive({ focus: 0 })

export const views = [
  {
    label: 'Unassigned',
    icon: 'lucide-inbox',
    test: (t) => isOpenStatus(t) && !t.assignee,
  },
  {
    label: 'My tickets',
    icon: 'lucide-user',
    test: (t) => isOpenStatus(t) && t.assignee === me,
  },
  {
    label: 'Breaching soon',
    icon: 'lucide-timer',
    test: (t) => clockRuns(t) && nextDue(t) < 240,
  },
  { label: 'All open', icon: 'lucide-ticket', test: isOpenStatus },
  { label: 'Resolved', icon: 'lucide-circle-check', test: isDone },
]
export const teamViews = teams.map((label) => ({
  label,
  icon: teamIcon[label],
  test: (t) => isOpenStatus(t) && t.team === label,
}))
const allViews = [...views, ...teamViews]
const viewTest = (name) =>
  allViews.find((v) => v.label === name)?.test ?? (() => true)
export const viewCount = (name) => tickets.filter(viewTest(name)).length

export const filterFields = {
  status: 'Status',
  priority: 'Priority',
  team: 'Team',
  assignee: 'Assignee',
}
export const filterKeys = Object.keys(filterFields)
export const filterValues = {
  status: statuses,
  priority: priorities,
  team: teams,
  assignee: ['Unassigned', ...agents.map((a) => a.name)],
}
export const filterIcon = {
  status: 'lucide-circle-dot',
  priority: 'lucide-chevrons-up',
  team: 'lucide-users',
  assignee: 'lucide-user',
}
export const activeFilters = computed(() =>
  filterKeys.filter((k) => list.filters[k]),
)
export function clearFilters() {
  for (const k of filterKeys) list.filters[k] = ''
  list.search = ''
}

export const sorts = [
  { label: 'Due soonest', value: 'due' },
  { label: 'Recently updated', value: 'updated' },
  { label: 'Priority', value: 'priority' },
]
const dueKey = (t) =>
  isDone(t) || t.status === 'Paused' ? Infinity : nextDue(t)
const comparators = {
  due: (a, b) => dueKey(a) - dueKey(b) || a.updatedMin - b.updatedMin,
  updated: (a, b) => a.updatedMin - b.updatedMin,
  priority: (a, b) =>
    priorityRank[a.priority] - priorityRank[b.priority] ||
    dueKey(a) - dueKey(b) ||
    0,
}

const inView = computed(() => tickets.filter(viewTest(list.view)))
export const shown = computed(() => {
  const f = list.filters
  const q = list.search.trim().toLowerCase()
  return inView.value
    .filter(
      (t) =>
        (!q ||
          `${t.id} ${t.subject} ${t.contact.name} ${t.contact.company}`
            .toLowerCase()
            .includes(q)) &&
        (!f.status || t.status === f.status) &&
        (!f.priority || t.priority === f.priority) &&
        (!f.team || t.team === f.team) &&
        (!f.assignee ||
          (f.assignee === 'Unassigned'
            ? !t.assignee
            : t.assignee === f.assignee)),
    )
    .sort(comparators[list.sort])
})
export const navIds = computed(() => shown.value.map((t) => t.id))

// Why the list is empty, or null when it isn't.
export const emptyKind = computed(() => {
  if (shown.value.length) return null
  if (!tickets.length) return 'First use'
  if (activeFilters.value.length || list.search.trim()) return 'No results'
  return 'Empty view'
})

// Lets a link open the list already filtered, e.g. `/#/?view=Unassigned`.
export function seedList(query) {
  if (query.view) list.view = query.view
  for (const k of filterKeys) if (query[k]) list.filters[k] = query[k]
  if (query.sort) list.sort = query.sort
}
