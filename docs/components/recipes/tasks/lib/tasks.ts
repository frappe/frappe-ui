import { computed, reactive, watch } from 'vue'
import dayjs from 'dayjs'

export const statuses = ['Backlog', 'Todo', 'In Progress', 'Done', 'Canceled']
export const statusIcon = {
  Backlog: 'lucide-circle-dashed',
  Todo: 'lucide-circle',
  'In Progress': 'lucide-circle-dot',
  Done: 'lucide-circle-check',
  Canceled: 'lucide-circle-x',
}
// The list groups by the stored value; the detail page writes it in sentence case.
export const statusLabel = (status) =>
  status === 'In Progress' ? 'In progress' : status

export const priorities = ['High', 'Medium', 'Low']
// Linear-style signal icons: more bars = higher priority. The bar count already
// encodes severity; color reinforces it — hot for High, warm for Medium, muted
// for Low so low-priority rows recede.
export const priorityIcon = {
  High: 'lucide-signal-high',
  Medium: 'lucide-signal-medium',
  Low: 'lucide-signal-low',
}
export const priorityColor = {
  High: 'text-ink-red-6',
  Medium: 'text-ink-amber-6',
  Low: 'text-ink-gray-5',
}
export const priorityRank = { High: 0, Medium: 1, Low: 2 }

// Linear-style labels. The theme only tints the badge — the label text
// carries the meaning, so the palette can stay small.
export const labelTheme = {
  Bug: 'red',
  Feature: 'blue',
  Improvement: 'green',
  Design: 'violet',
  Research: 'amber',
  Backend: 'gray',
  Frontend: 'gray',
  Docs: 'gray',
  Chore: 'gray',
}
// Labels render as neutral gray-outline badges so the column stays quiet; the
// only color is a small dot that keeps each label recognizable at a glance.
export const themeDot = {
  red: 'bg-surface-red-6',
  blue: 'bg-surface-blue-6',
  green: 'bg-surface-green-6',
  amber: 'bg-surface-amber-6',
  violet: 'bg-surface-violet-6',
  gray: 'bg-surface-gray-6',
}
export const labelDotClass = (label) => themeDot[labelTheme[label]]

export const me = 'Rhea Kapoor'
export const people = [
  { name: 'Rhea Kapoor', image: 'https://i.pravatar.cc/150?img=1' },
  {
    name: 'Evan You',
    image: 'https://avatars.githubusercontent.com/u/499550?v=4',
  },
  { name: 'Priya Nair', image: 'https://i.pravatar.cc/150?img=5' },
  { name: 'Sam Rivera', image: 'https://i.pravatar.cc/150?img=12' },
  { name: 'Ana Costa', image: 'https://i.pravatar.cc/150?img=20' },
  { name: 'Maya Iyer', image: 'https://i.pravatar.cc/150?img=27' },
]
export const imageOf = (name) => people.find((p) => p.name === name)?.image

export const projects = [
  { name: 'Website Redesign', icon: 'lucide-globe' },
  { name: 'Mobile App', icon: 'lucide-smartphone' },
  { name: 'Design System', icon: 'lucide-shapes' },
  { name: 'Q3 Launch', icon: 'lucide-rocket' },
]

// A fixed "today", so relative due dates read the same on every visit.
export const TODAY = '2026-07-03'

export function dueInfo(due, status) {
  if (!due) return null
  const finished = status === 'Done' || status === 'Canceled'
  const short = dayjs(due).format('MMM D')
  const diff = dayjs(due).diff(dayjs(TODAY), 'day')
  let relative = `Due ${short}`
  if (!finished) {
    if (diff === 0) relative = 'Due today'
    else if (diff === 1) relative = 'Due tomorrow'
    else if (diff > 1) relative = `Due in ${diff} days`
    else if (diff === -1) relative = 'Overdue by 1 day'
    else relative = `Overdue by ${-diff} days`
  }
  return { short, relative, overdue: !finished && diff < 0 }
}

// Activity items. A comment carries text; every other type is a system event.
const ev = (type, actor, time, to = '') => ({ type, actor, time, to })
// A comment's text is HTML, what the composer's editor speaks. Plain strings
// in the fixtures are wrapped as one paragraph.
const asHtml = (text) => (text.startsWith('<') ? text : `<p>${text}</p>`)

// What the editor hands over can carry empty paragraphs and breaks at either
// end (Enter, or a newline typed before posting). Each one would show as an
// empty line under the text, so they are trimmed; '' means nothing is left.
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
const comment = (actor, time, text) => ({
  type: 'comment',
  actor,
  time,
  text: asHtml(text),
})

// Motion for things that open and close (the composer's footer, a rail card's
// body), declared once so they share a curve: cubic-bezier(0.23, 1, 0.32, 1).
// `fold` goes on a `grid` wrapper whose only child is `min-h-0
// overflow-hidden`: the row runs 0fr to 1fr, so the real height animates. Open
// is 200ms with the fade starting 50ms late, so nothing fades in while still
// clipped; close is 150ms with the fade done in 100ms, so no clipped text shows
// while it shrinks. With reduced motion the height snaps and only a 100ms fade
// stays.
export const fold = {
  open: 'grid-rows-[1fr] opacity-100 [transition:grid-template-rows_200ms_cubic-bezier(0.23,1,0.32,1),opacity_200ms_cubic-bezier(0.23,1,0.32,1)_50ms] motion-reduce:[transition:opacity_100ms]',
  closed:
    'grid-rows-[0fr] opacity-0 [transition:grid-template-rows_150ms_cubic-bezier(0.23,1,0.32,1),opacity_100ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:[transition:opacity_100ms]',
}
// A box that grows from one line to more: its min-height animates.
export const grow = {
  open: '[transition:min-height_200ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:[transition:none]',
  closed:
    '[transition:min-height_150ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:[transition:none]',
}
// A chevron that turns instead of swapping.
export const turn =
  '[transition:transform_150ms_cubic-bezier(0.23,1,0.32,1)] motion-reduce:[transition:none]'

// The look of rich text, shared by the composer and a posted comment so the
// two match: the prose size, and no outer margin on the first and last block so
// the box padding is the only space around it.
export const richText =
  'prose-sm prose-code:before:content-none prose-code:after:content-none [&_.ProseMirror>:first-child]:mt-0 [&_.ProseMirror>:last-child]:mb-0'

export const eventIcon = (e) =>
  ({
    created: 'lucide-plus',
    assigned: 'lucide-user-plus',
    label: 'lucide-tag',
    due: 'lucide-calendar',
    status: statusIcon[e.to] || 'lucide-circle-dot',
    priority: priorityIcon[e.to] || 'lucide-signal',
  })[e.type]

export function eventText(e) {
  switch (e.type) {
    case 'created':
      return 'created the task'
    case 'status':
      return `changed the status to ${statusLabel(e.to)}`
    case 'priority':
      return `changed the priority to ${e.to}`
    case 'assigned':
      return `assigned ${e.to}`
    case 'label':
      return `added the label ${e.to}`
    case 'due':
      return `set the due date to ${e.to}`
  }
  return ''
}

const cl = (items) =>
  items.map(([text, done], i) => ({ id: i + 1, text, done }))

const rawTasks = [
  // Website Redesign
  {
    id: 245,
    title: 'Fix layout shift on the pricing page',
    project: 'Website Redesign',
    status: 'In Progress',
    priority: 'High',
    labels: ['Bug', 'Frontend'],
    assignees: ['Priya Nair'],
    owner: 'Rhea Kapoor',
    due: '2026-07-06',
    description:
      'The hero image loads without reserved space, so the whole page jumps once it decodes. Set explicit dimensions and measure CLS before and after.',
    comments: [],
  },
  {
    id: 231,
    title: 'Fix validation errors in the checkout flow',
    project: 'Website Redesign',
    status: 'In Progress',
    priority: 'High',
    labels: ['Bug', 'Frontend'],
    assignees: ['Rhea Kapoor', 'Evan You'],
    owner: 'Evan You',
    due: '2026-07-06',
    description:
      'The payment step accepts an empty billing address and then fails at the gateway with a generic error. Validate required fields inline, surface gateway errors next to the affected field, and keep the entered card details on retry.',
    checklist: cl([
      ['Reproduce the bug on staging', true],
      ['Validate required billing fields inline', true],
      ['Show gateway errors next to the affected field', false],
      ['Keep card details after a failed retry', false],
      ['Add regression tests for the saved-card path', false],
    ]),
    activity: [
      ev('created', 'Evan You', '2w ago'),
      comment(
        'Evan You',
        '2w ago',
        'Steps to reproduce: add any item, pay with a saved card and leave the billing address empty.',
      ),
      ev('assigned', 'Evan You', '5d ago', 'Rhea Kapoor'),
      ev('label', 'Evan You', '5d ago', 'Bug'),
      ev('label', 'Evan You', '5d ago', 'Frontend'),
      ev('status', 'Evan You', '5d ago', 'Todo'),
      ev('due', 'Evan You', '4d ago', 'Jul 6'),
      ev('status', 'Rhea Kapoor', '4d ago', 'In Progress'),
      comment(
        'Evan You',
        '2h ago',
        'Reproduced it — the address form skips validation when you pay with a saved card. That path is probably the real bug.',
      ),
      comment(
        'Rhea Kapoor',
        '1h ago',
        '<p>Agreed. Fixing the saved-card path first, then <strong>adding inline errors</strong> for the rest of the form. Order of work:</p><ol><li>The saved-card path</li><li>Inline errors on the address form</li><li>Regression tests, see <a href="https://example.com/checkout">the checkout spec</a> and <code>validateAddress()</code></li></ol>',
      ),
    ],
  },
  // Long text and many items: a 110-character title, five labels, three
  // assignees and a long discussion.
  {
    id: 247,
    title:
      'Make the checkout address form validate every saved-card payment and keep entered details after a failed retry',
    project: 'Website Redesign',
    status: 'In Progress',
    priority: 'High',
    labels: ['Bug', 'Feature', 'Frontend', 'Backend', 'Design'],
    assignees: ['Priya Nair', 'Sam Rivera', 'Evan You'],
    owner: 'Evan You',
    due: '2026-07-01',
    description:
      'Split out of #231. Saved-card payments skip the address form entirely, so the gateway rejects them with a generic error. Run the same validation on both paths, show errors next to the field that caused them, and keep everything the customer typed when the retry fails. Design needs to review the error copy before it ships.',
    checklist: cl([
      ['Share the validation rules between both payment paths', true],
      ['Write the inline error copy', true],
      ['Design review of the error states', false],
      ['Keep entered details after a failed retry', false],
      ['Add a gateway error mapping table', false],
      ['Cover the saved-card path with tests', false],
      ['Check the flow with a screen reader', false],
    ]),
    activity: [
      ev('created', 'Evan You', '6w ago'),
      comment(
        'Evan You',
        '6w ago',
        'Splitting this out of #231. The saved-card path and the normal path both need the same validation rules.',
      ),
      ev('assigned', 'Evan You', '5w ago', 'Priya Nair'),
      ev('assigned', 'Evan You', '5w ago', 'Sam Rivera'),
      ev('label', 'Evan You', '5w ago', 'Bug'),
      ev('label', 'Evan You', '5w ago', 'Frontend'),
      ev('label', 'Evan You', '5w ago', 'Backend'),
      comment(
        'Priya Nair',
        '4w ago',
        'I can take the form side. Sam, can you own the gateway error mapping?',
      ),
      comment(
        'Sam Rivera',
        '4w ago',
        'Yes. I will start with the decline codes.',
      ),
      ev('label', 'Evan You', '3w ago', 'Feature'),
      ev('label', 'Evan You', '3w ago', 'Design'),
      ev('status', 'Evan You', '3w ago', 'Todo'),
      ev('status', 'Priya Nair', '3w ago', 'In Progress'),
      comment(
        'Priya Nair',
        '3w ago',
        'Shared validator is in. The address form uses it now; the saved-card path is next.',
      ),
      comment(
        'Evan You',
        '2w ago',
        'Looks good. Please keep the error text in one file so design can edit it without touching components.',
      ),
      ev('due', 'Evan You', '2w ago', 'Jul 1'),
      comment(
        'Sam Rivera',
        '1w ago',
        'Mapping table covers 14 of the 19 decline codes. The rest need product input on the wording.',
      ),
      comment(
        'Priya Nair',
        '5d ago',
        'Saved-card path validates now. I am seeing a focus jump on the first error, looking into it.',
      ),
      comment(
        'Evan You',
        '2d ago',
        'The focus jump is the same bug as the pricing page shift. I will fold it into this task.',
      ),
      ev('priority', 'Rhea Kapoor', '2d ago', 'High'),
      comment(
        'Rhea Kapoor',
        '1d ago',
        'This is blocking the launch checklist, so it is High from here. Can we land it by Wednesday?',
      ),
      comment(
        'Sam Rivera',
        '3h ago',
        'Wednesday works for the mapping. I need the final wording by tomorrow.',
      ),
      comment(
        'Priya Nair',
        '1h ago',
        'Form side is done except the screen reader pass. Starting that now.',
      ),
      comment(
        'Evan You',
        '20m ago',
        'Great. I will review the PR when it is up.',
      ),
    ],
  },
  // First use: nothing set yet.
  {
    id: 246,
    title: 'Plan the Q4 roadmap review',
    project: 'Website Redesign',
    status: 'Todo',
    priority: 'Medium',
    labels: [],
    assignees: [],
    owner: 'Rhea Kapoor',
    due: '',
    description: '',
    activity: [ev('created', 'Rhea Kapoor', 'Just now')],
  },
  {
    id: 228,
    title: 'Migrate marketing pages to the new CMS',
    project: 'Website Redesign',
    status: 'In Progress',
    priority: 'Medium',
    labels: ['Feature', 'Backend'],
    assignees: ['Priya Nair'],
    owner: 'Rhea Kapoor',
    due: '2026-07-08',
    description:
      'Move the pricing, about, and careers pages off the legacy templates. Content is already exported — wire up the new layouts and set redirects for the old URLs.',
    comments: [],
  },
  {
    id: 242,
    title: 'Rebuild the top navigation as a sticky header',
    project: 'Website Redesign',
    status: 'Todo',
    priority: 'Medium',
    labels: ['Feature', 'Frontend'],
    assignees: ['Sam Rivera'],
    owner: 'Rhea Kapoor',
    due: '2026-07-11',
    description:
      'The nav should stay pinned on scroll and collapse into a compact bar past the fold. Keep the mega-menu behavior on desktop and the drawer on mobile.',
    comments: [],
  },
  {
    id: 238,
    title: 'Add dark mode to the marketing site',
    project: 'Website Redesign',
    status: 'Todo',
    priority: 'High',
    labels: ['Feature', 'Design'],
    assignees: ['Evan You'],
    owner: 'Ana Costa',
    due: '2026-07-14',
    description:
      'Respect the OS preference by default and add a manual toggle in the footer. Audit the illustrations for both themes before shipping.',
    comments: [],
  },
  {
    id: 221,
    title: 'Consolidate duplicate utility classes',
    project: 'Website Redesign',
    status: 'Backlog',
    priority: 'Low',
    labels: ['Chore', 'Frontend'],
    assignees: ['Maya Iyer'],
    owner: 'Sam Rivera',
    due: '',
    description:
      'The stylesheet has grown three near-identical spacing helpers. Collapse them to the token scale and delete the dead rules.',
    comments: [],
  },
  {
    id: 216,
    title: 'Set up analytics events for the signup funnel',
    project: 'Website Redesign',
    status: 'Backlog',
    priority: 'Medium',
    labels: ['Backend'],
    assignees: ['Sam Rivera'],
    owner: 'Rhea Kapoor',
    due: '',
    description:
      'Instrument each step of the signup funnel so we can see where people drop off. Match the event names to the existing dashboard schema.',
    comments: [],
  },
  {
    id: 199,
    title: 'Launch the redesigned homepage',
    project: 'Website Redesign',
    status: 'Done',
    priority: 'High',
    labels: ['Feature'],
    assignees: ['Rhea Kapoor'],
    owner: 'Rhea Kapoor',
    due: '2026-06-28',
    description:
      'Final cutover from the old homepage. Redirects verified, Lighthouse scores green, and the old template archived.',
    checklist: cl([
      ['Verify redirects from the old URLs', true],
      ['Check Lighthouse scores', true],
      ['Archive the old template', true],
    ]),
    activity: [
      ev('created', 'Rhea Kapoor', '5w ago'),
      ev('status', 'Rhea Kapoor', '3w ago', 'In Progress'),
      comment('Rhea Kapoor', '6d ago', 'Cutover is done. Redirects verified.'),
      ev('status', 'Rhea Kapoor', '5d ago', 'Done'),
    ],
  },
  {
    id: 203,
    title: 'Prototype animated page transitions',
    project: 'Website Redesign',
    status: 'Canceled',
    priority: 'Low',
    labels: ['Research'],
    assignees: ['Evan You'],
    owner: 'Evan You',
    due: '',
    description:
      'Dropped in favor of shipping the redesign sooner — revisit after launch.',
    checklist: cl([
      ['Pick two candidate transitions', true],
      ['Measure the cost on mid-range phones', false],
    ]),
    activity: [
      ev('created', 'Evan You', '8w ago'),
      ev('status', 'Evan You', '7w ago', 'In Progress'),
      comment(
        'Evan You',
        '5w ago',
        'Parking this until after launch. The redesign needs the time more.',
      ),
      ev('status', 'Evan You', '5w ago', 'Canceled'),
    ],
  },

  // Mobile App
  {
    id: 244,
    title: 'Fix push notifications not arriving on iOS 17',
    project: 'Mobile App',
    status: 'In Progress',
    priority: 'High',
    labels: ['Bug', 'Backend'],
    assignees: ['Sam Rivera'],
    owner: 'Rhea Kapoor',
    due: '2026-07-07',
    description:
      'A chunk of iOS 17 devices stopped receiving pushes after the last release. Suspect the APNs token refresh — add logging around registration and compare against Android.',
    comments: [
      {
        author: 'Sam Rivera',
        time: '5h ago',
        text: 'Tokens look stale for users who upgraded in place. Testing a forced re-registration on launch.',
      },
    ],
  },
  {
    id: 241,
    title: 'Add biometric login',
    project: 'Mobile App',
    status: 'In Progress',
    priority: 'Medium',
    labels: ['Feature'],
    assignees: ['Evan You'],
    owner: 'Priya Nair',
    due: '2026-07-09',
    description:
      'Let people unlock the app with Face ID / fingerprint after the first password login. Fall back to the passcode when biometrics fail twice.',
    comments: [],
  },
  {
    id: 235,
    title: 'Review the onboarding flow prototype',
    project: 'Mobile App',
    status: 'Todo',
    priority: 'High',
    labels: ['Design'],
    assignees: ['Rhea Kapoor'],
    owner: 'Ana Costa',
    due: '2026-07-07',
    description:
      'Second iteration is up. Focus on the empty states and the progress indicator — both changed since the last review.',
    comments: [
      {
        author: 'Ana Costa',
        time: '1d ago',
        text: 'Prototype link is in the project description. The step counter is the part I am least sure about.',
      },
    ],
  },
  {
    id: 237,
    title: 'Build offline mode for the task list',
    project: 'Mobile App',
    status: 'Todo',
    priority: 'High',
    labels: ['Feature'],
    assignees: ['Priya Nair'],
    owner: 'Rhea Kapoor',
    due: '2026-07-13',
    description:
      'Cache the task list locally and queue edits made while offline, then reconcile on reconnect. Show a clear indicator when changes are pending sync.',
    comments: [],
  },
  {
    id: 233,
    title: 'Set up crash reporting for the beta build',
    project: 'Mobile App',
    status: 'Todo',
    priority: 'Medium',
    labels: ['Improvement'],
    assignees: ['Sam Rivera'],
    owner: 'Rhea Kapoor',
    due: '2026-07-10',
    description:
      'Beta testers are reporting crashes we cannot reproduce. Add a crash reporter to the beta build and symbolicate stack traces in CI so reports arrive readable.',
    comments: [],
  },
  {
    id: 230,
    title: 'Reduce app cold-start time',
    project: 'Mobile App',
    status: 'Backlog',
    priority: 'Medium',
    labels: ['Improvement'],
    assignees: ['Sam Rivera'],
    owner: 'Rhea Kapoor',
    due: '',
    description:
      'Cold start is over two seconds on mid-range Android devices. Profile the launch path and defer anything that is not needed for the first screen.',
    comments: [],
  },
  {
    id: 224,
    title: 'Localize the app into Spanish and German',
    project: 'Mobile App',
    status: 'Backlog',
    priority: 'Low',
    labels: ['Feature'],
    assignees: ['Ana Costa'],
    owner: 'Maya Iyer',
    due: '',
    description:
      'Extract the remaining hardcoded strings, wire up the translation files, and check the layouts for text that overflows once translated.',
    comments: [],
  },
  {
    id: 210,
    title: 'Ship the redesigned tab bar',
    project: 'Mobile App',
    status: 'Done',
    priority: 'High',
    labels: ['Design'],
    assignees: ['Maya Iyer'],
    owner: 'Rhea Kapoor',
    due: '2026-06-30',
    description:
      'New five-tab layout with the create action promoted to the center. Rolled out to 100% after a clean week on the beta channel.',
    comments: [],
  },

  // Design System
  {
    id: 236,
    title: 'Migrate components to design tokens',
    project: 'Design System',
    status: 'In Progress',
    priority: 'High',
    labels: ['Improvement', 'Frontend'],
    assignees: ['Maya Iyer'],
    owner: 'Rhea Kapoor',
    due: '2026-07-08',
    description:
      'Replace the remaining hardcoded colors and spacing with semantic tokens so theming works in one place. Start with the form controls.',
    comments: [],
  },
  {
    id: 229,
    title: 'Document the Button component API',
    project: 'Design System',
    status: 'Todo',
    priority: 'Medium',
    labels: ['Docs'],
    assignees: ['Priya Nair'],
    owner: 'Rhea Kapoor',
    due: '2026-07-12',
    description:
      'Write the props table, list every variant and size, and add copy-paste examples for the common cases. Link it from the component page.',
    comments: [],
  },
  {
    id: 222,
    title: 'Add a DatePicker component',
    project: 'Design System',
    status: 'Todo',
    priority: 'High',
    labels: ['Feature', 'Frontend'],
    assignees: ['Evan You'],
    owner: 'Maya Iyer',
    due: '2026-07-16',
    description:
      'A keyboard-accessible date picker with range support and a text input fallback. Match the existing popover and token conventions.',
    comments: [],
  },
  {
    id: 219,
    title: 'Explore a two-tone illustration style',
    project: 'Design System',
    status: 'Backlog',
    priority: 'Low',
    labels: ['Design', 'Research'],
    assignees: ['Maya Iyer'],
    owner: 'Priya Nair',
    due: '',
    description:
      'A lighter, more geometric direction that scales down cleanly to 16px marks. Timebox to a week of exploration.',
    comments: [],
  },
  {
    id: 214,
    title: 'Audit spacing token usage across marketing pages',
    project: 'Design System',
    status: 'Backlog',
    priority: 'Medium',
    labels: ['Chore'],
    assignees: [],
    owner: 'Sam Rivera',
    due: '',
    description:
      'Marketing pages have drifted from the spacing scale. List the offending pages and the one-off values they use.',
    comments: [],
  },
  {
    id: 212,
    title: 'Audit color contrast for accessibility',
    project: 'Design System',
    status: 'Backlog',
    priority: 'Low',
    labels: ['Research', 'Design'],
    assignees: ['Ana Costa'],
    owner: 'Priya Nair',
    due: '',
    description:
      'Check text and interactive colors against WCAG AA in both themes. Flag the tokens that fail and propose adjusted values.',
    comments: [],
  },
  {
    id: 208,
    title: 'Ship empty-state illustrations',
    project: 'Design System',
    status: 'Done',
    priority: 'High',
    labels: ['Design'],
    assignees: ['Rhea Kapoor'],
    owner: 'Rhea Kapoor',
    due: '2026-07-01',
    description:
      'Final set of six empty-state illustrations, exported for both themes and wired into the component library.',
    comments: [
      {
        author: 'Priya Nair',
        time: '3d ago',
        text: 'These look great in the app. Nice work!',
      },
    ],
  },
  {
    id: 205,
    title: 'Publish the icon library v2',
    project: 'Design System',
    status: 'Done',
    priority: 'Medium',
    labels: ['Design'],
    assignees: ['Maya Iyer'],
    owner: 'Rhea Kapoor',
    due: '2026-06-27',
    description:
      'Redrawn on a consistent 24px grid with a lighter stroke. Published to the package and the Figma library in sync.',
    comments: [],
  },

  // Q3 Launch
  {
    id: 243,
    title: 'Finalize pricing and packaging',
    project: 'Q3 Launch',
    status: 'In Progress',
    priority: 'High',
    labels: ['Research'],
    assignees: ['Rhea Kapoor'],
    owner: 'Rhea Kapoor',
    due: '2026-07-06',
    description:
      'Lock the three tiers and what goes in each. Pull the willingness-to-pay numbers from the last survey and get sign-off from sales.',
    comments: [],
  },
  {
    id: 240,
    title: 'Prepare QA checklist for the release candidate',
    project: 'Q3 Launch',
    status: 'In Progress',
    priority: 'High',
    labels: ['Chore'],
    assignees: ['Ana Costa'],
    owner: 'Rhea Kapoor',
    due: '2026-07-05',
    description:
      'Collect the regression scenarios from the last two releases into a single checklist, ordered by risk. Everything above the line must pass before we cut the release candidate.',
    comments: [],
  },
  {
    id: 239,
    title: 'Prepare the press kit',
    project: 'Q3 Launch',
    status: 'Todo',
    priority: 'High',
    labels: ['Docs', 'Design'],
    assignees: ['Ana Costa'],
    owner: 'Rhea Kapoor',
    due: '2026-07-10',
    description:
      'Assemble the fact sheet, founder bios, logo pack, and three product screenshots into a single downloadable kit for press.',
    comments: [],
  },
  {
    id: 234,
    title: 'Set up the launch landing page',
    project: 'Q3 Launch',
    status: 'Todo',
    priority: 'Medium',
    labels: ['Feature', 'Frontend'],
    assignees: ['Priya Nair'],
    owner: 'Rhea Kapoor',
    due: '2026-07-13',
    description:
      'A single page with the announcement, a demo video, and an email capture. Wire the form to the marketing list and add the launch-day banner.',
    comments: [],
  },
  {
    id: 226,
    title: 'Draft the launch announcement email',
    project: 'Q3 Launch',
    status: 'Todo',
    priority: 'Low',
    labels: ['Docs'],
    assignees: ['Rhea Kapoor'],
    owner: 'Rhea Kapoor',
    due: '2026-07-15',
    description:
      'First draft of the announcement for the existing-customer list: what changed, what it costs, and one clear call to action. Marketing reviews it on the 16th.',
    comments: [],
  },
  {
    id: 227,
    title: 'Draft the launch-day runbook',
    project: 'Q3 Launch',
    status: 'Backlog',
    priority: 'Medium',
    labels: ['Docs', 'Chore'],
    assignees: ['Sam Rivera'],
    owner: 'Rhea Kapoor',
    due: '',
    description:
      'Step-by-step timeline for launch day: who flips which switch, in what order, and the rollback plan if something goes sideways.',
    comments: [],
  },
  {
    id: 218,
    title: 'Line up customer testimonials',
    project: 'Q3 Launch',
    status: 'Backlog',
    priority: 'Low',
    labels: ['Research'],
    assignees: ['Ana Costa'],
    owner: 'Ana Costa',
    due: '',
    description:
      'Reach out to five beta customers for a short quote and a logo release. Two confirmed so far.',
    comments: [],
  },
  {
    id: 201,
    title: 'Beta program wrap-up report',
    project: 'Q3 Launch',
    status: 'Done',
    priority: 'High',
    labels: ['Docs'],
    assignees: ['Rhea Kapoor'],
    owner: 'Rhea Kapoor',
    due: '2026-06-25',
    description:
      'What we learned from the eight-week beta: top requests, the bugs we fixed, and the three things we deliberately deferred.',
    comments: [],
  },
]

// Every task carries an HTML description (what the editor speaks), a checklist
// and an activity array: system events interleaved with comments.
function hydrate(raw) {
  const { comments = [], activity, checklist = [], ...task } = raw
  const items = activity ?? [
    ev('created', task.owner, '3w ago'),
    ...comments.map((c) => comment(c.author, c.time, c.text)),
  ]
  return {
    ...task,
    description: task.description ? `<p>${task.description}</p>` : '',
    checklist,
    activity: items.map((item, i) => ({ ...item, id: `${task.id}-${i}` })),
  }
}

export const tasks = reactive(rawTasks.map(hydrate))

export const taskById = (id) => tasks.find((t) => t.id === id)

let commentSeq = 0
export function addComment(task, text) {
  const body = trimHtml(text)
  if (!body) return
  task.activity.push({
    id: `${task.id}-new-${commentSeq++}`,
    type: 'comment',
    actor: me,
    time: 'Just now',
    text: asHtml(body),
  })
}

export function logEvent(task, type, to = '') {
  task.activity.push({
    id: `${task.id}-new-${commentSeq++}`,
    type,
    actor: me,
    time: 'Just now',
    to,
  })
}

export function removeTask(id) {
  const i = tasks.findIndex((t) => t.id === id)
  if (i > -1) tasks.splice(i, 1)
}

// Activity as a sequence of segments: every comment stands alone, and a run of
// 3 or more system events folds into one "Show N events" row.
export function segmentActivity(activity) {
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
  for (const item of activity) {
    if (item.type === 'comment') {
      flush()
      segments.push({ kind: 'item', key: item.id, item })
    } else {
      run.push(item)
    }
  }
  flush()
  return segments
}

export const checklistDone = (task) =>
  task.checklist.filter((c) => c.done).length

// ---------------------------------------------------------------------------
// The task list's shared state: scope, filters, grouping and order. Every list
// variant reads it, and so does the detail page's prev/next, so "3 of 24"
// follows the list you came from.
// ---------------------------------------------------------------------------

// People who can look at the list. Noor has no tasks yet; Leo's are all done.
export const viewers = ['Rhea Kapoor', 'Noor Haddad', 'Leo Martin']
tasks.push(
  ...[
    {
      id: 196,
      title: 'Hand over the onboarding checklist',
      project: 'Onboarding',
      status: 'Done',
      priority: 'Medium',
      labels: ['Docs'],
      assignees: ['Leo Martin'],
      owner: 'Leo Martin',
      due: '2026-06-24',
      audience: ['Leo Martin'],
      description:
        'Everything a new hire needs in the first week, in one place.',
    },
    {
      id: 192,
      title: 'Retire the old welcome email',
      project: 'Onboarding',
      status: 'Canceled',
      priority: 'Low',
      labels: [],
      assignees: ['Leo Martin'],
      owner: 'Leo Martin',
      due: '',
      audience: ['Leo Martin'],
      description: 'Replaced by the in-app tour.',
    },
  ].map(hydrate),
)

export const dueGroups = ['Overdue', 'Today', 'This week', 'Later', 'No date']
export const isFinished = (task) =>
  task.status === 'Done' || task.status === 'Canceled'

// Which time group a task sits in. Finished tasks don't count as overdue.
export function dueBucket(task) {
  if (isFinished(task)) return 'Completed'
  if (!task.due) return 'No date'
  const diff = dayjs(task.due).diff(dayjs(TODAY), 'day')
  if (diff < 0) return 'Overdue'
  if (diff === 0) return 'Today'
  if (diff <= 7) return 'This week'
  return 'Later'
}

// The list cell for a due date: the short date, or the detail page's relative
// wording once it is overdue. The tip always carries the relative wording.
export function dueCell(task) {
  const info = dueInfo(task.due, task.status)
  if (!info) return null
  return {
    text: info.overdue ? info.relative : info.short,
    tip: info.relative,
    overdue: info.overdue,
  }
}

export const list = reactive({
  viewer: me,
  view: 'My tasks',
  scope: 'all',
  filters: { status: '', priority: '', project: '', label: '', due: '' },
  groupBy: 'status',
  orderBy: 'priority',
  showCompleted: true,
  collapsed: {},
  selection: [],
  // The row J/K continue from. It is remembered for good, but only drawn while
  // `keyboard` is true: the user is moving with the keys, or came back with Esc.
  active: '',
  keyboard: false,
  // Where the open task was opened from: 'list' (a row or a list shortcut),
  // 'search', or '' for a direct link. The detail breadcrumbs follow it.
  origin: '',
  // Task ids, most recently opened first. Search shows them as Recent.
  recent: [],
})

export const filterFields = {
  status: 'Status',
  priority: 'Priority',
  project: 'Project',
  label: 'Label',
  due: 'Due',
}
export const projectNames = [...projects.map((p) => p.name), 'Onboarding']
export const projectIconOf = (name) =>
  projects.find((p) => p.name === name)?.icon ?? 'lucide-flag'

const scopeTest = {
  assigned: (t) => t.assignees.includes(list.viewer),
  created: (t) => t.owner === list.viewer,
  all: () => true,
}

const baseTasks = computed(() =>
  tasks.filter(
    (t) =>
      (!t.audience || t.audience.includes(list.viewer)) &&
      (list.view === 'My tasks' || t.project === list.view),
  ),
)
const shownTasks = computed(() =>
  baseTasks.value.filter((t) => list.showCompleted || !isFinished(t)),
)

export const scopeCounts = computed(() => ({
  assigned: shownTasks.value.filter(scopeTest.assigned).length,
  created: shownTasks.value.filter(scopeTest.created).length,
  all: shownTasks.value.length,
}))

// Inside one project the Project filter and grouping mean nothing, so they go.
// A value left over from My tasks is cleared, so it can't narrow the list.
export const inProject = computed(() => list.view !== 'My tasks')
export const filterKeys = computed(() =>
  Object.keys(filterFields).filter(
    (k) => !(inProject.value && k === 'project'),
  ),
)
watch(
  inProject,
  (inside) => {
    if (!inside) return
    list.filters.project = ''
    if (list.groupBy === 'project') list.groupBy = 'status'
  },
  { immediate: true, flush: 'sync' },
)

export const activeFilters = computed(() =>
  filterKeys.value
    .filter((k) => list.filters[k])
    .map((field) => {
      const value = list.filters[field]
      const shown = field === 'status' ? statusLabel(value) : value
      return {
        field,
        value,
        text: `${filterFields[field]} is ${field === 'due' ? shown.toLowerCase() : shown}`,
      }
    }),
)
export function clearFilters() {
  for (const k of Object.keys(list.filters)) list.filters[k] = ''
}

const filteredTasks = computed(() => {
  const f = list.filters
  return shownTasks.value.filter(
    (t) =>
      scopeTest[list.scope](t) &&
      (!f.status || t.status === f.status) &&
      (!f.priority || t.priority === f.priority) &&
      (!f.project || t.project === f.project) &&
      (!f.label || t.labels.includes(f.label)) &&
      (!f.due || dueBucket(t) === f.due),
  )
})

// "2h ago", "5d ago", "Just now" to minutes, so Updated can order tasks.
const unitMinutes = { m: 1, h: 60, d: 1440, w: 10080 }
function minutesAgo(text = '') {
  const m = text.match(/(\d+)([mhdw])/)
  return m ? Number(m[1]) * unitMinutes[m[2]] : 0
}
const updatedAt = (t) => minutesAgo(t.activity.at(-1)?.time)
const dueCmp = (a, b) => (a.due || '9999').localeCompare(b.due || '9999')
const byPriority = (a, b) => priorityRank[a.priority] - priorityRank[b.priority]

const comparators = {
  priority: (a, b) => byPriority(a, b) || dueCmp(a, b),
  due: (a, b) => dueCmp(a, b) || byPriority(a, b),
  updated: (a, b) => updatedAt(a) - updatedAt(b),
}
const sortTasks = (items) => [...items].sort(comparators[list.orderBy])

const dueIcons = {
  Overdue: 'lucide-calendar-clock',
  Today: 'lucide-calendar-check',
  'This week': 'lucide-calendar-days',
  Later: 'lucide-calendar-range',
  'No date': 'lucide-calendar-off',
  Completed: 'lucide-circle-check',
}
function groupDefs() {
  if (list.groupBy === 'project')
    return projectNames.map((key) => ({
      key,
      label: key,
      icon: projectIconOf(key),
    }))
  if (list.groupBy === 'due')
    return [...dueGroups, 'Completed'].map((key) => ({
      key,
      label: key,
      icon: dueIcons[key],
      tone: key === 'Overdue' ? 'danger' : '',
    }))
  return ['In Progress', 'Todo', 'Backlog', 'Done', 'Canceled'].map((key) => ({
    key,
    label: statusLabel(key),
    icon: statusIcon[key],
  }))
}
function groupKey(task) {
  if (list.groupBy === 'project') return task.project
  if (list.groupBy === 'due') return dueBucket(task)
  return task.status
}

const startsCollapsed = (id) =>
  ['status:Done', 'status:Canceled', 'due:Completed'].includes(id)
export const isOpen = (group) =>
  group.flat ||
  !(group.id in list.collapsed
    ? list.collapsed[group.id]
    : startsCollapsed(group.id))
export function toggleGroup(group) {
  list.collapsed[group.id] = isOpen(group)
}

export const taskGroups = computed(() => {
  const sorted = sortTasks(filteredTasks.value)
  if (list.groupBy === 'none')
    return sorted.length
      ? [{ id: 'none', key: 'all', label: '', flat: true, tasks: sorted }]
      : []
  return groupDefs()
    .map((def) => ({
      ...def,
      id: `${list.groupBy}:${def.key}`,
      tasks: sorted.filter((t) => groupKey(t) === def.key),
    }))
    .filter((g) => g.tasks.length)
})

// One entry per task in list order. `first` marks where a group header goes.
export const taskRows = computed(() =>
  taskGroups.value.flatMap((group) =>
    group.tasks.map((task, i) => ({
      id: task.id,
      task,
      group,
      first: i === 0,
    })),
  ),
)
// The tasks you can step through: the ones in groups that are open.
export const navIds = computed(() =>
  taskRows.value.filter((r) => isOpen(r.group)).map((r) => r.id),
)

// Finished tasks the scope holds while Show completed is off.
export const hiddenCompleted = computed(() =>
  list.showCompleted
    ? 0
    : baseTasks.value.filter((t) => scopeTest[list.scope](t) && isFinished(t))
        .length,
)

// Why the list is empty, or null when it isn't.
export const emptyKind = computed(() => {
  if (taskGroups.value.length) return null
  if (activeFilters.value.length) return 'No results'
  if (!baseTasks.value.some(scopeTest[list.scope])) return 'First use'
  return 'All done'
})

export function createTask(fields) {
  const id = Math.max(...tasks.map((t) => t.id)) + 1
  tasks.unshift(
    hydrate({
      id,
      title: fields.title.trim(),
      project: fields.project,
      status: fields.status,
      priority: fields.priority,
      labels: [...(fields.labels ?? [])],
      assignees: [...(fields.assignees ?? [])],
      owner: list.viewer,
      due: fields.due || '',
      description: (fields.description || '')
        .trim()
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;'),
      activity: [ev('created', list.viewer, 'Just now')],
    }),
  )
  list.active = String(id)
  return id
}
export function setStatusOf(ids, status) {
  for (const id of ids) {
    const task = taskById(Number(id))
    if (task && task.status !== status) {
      task.status = status
      logEvent(task, 'status', status)
    }
  }
}
export function assignTo(ids, name) {
  for (const id of ids) {
    const task = taskById(Number(id))
    if (task && !task.assignees.includes(name)) {
      task.assignees = [...task.assignees, name]
      logEvent(task, 'assigned', name)
    }
  }
}
export function deleteTasks(ids) {
  for (const id of ids) removeTask(Number(id))
  list.selection = []
}

// Lets a link open the list already filtered, e.g. `/#/?scope=created`.
export function seedList(query) {
  if (query.viewer) list.viewer = query.viewer
  if (query.scope) list.scope = query.scope
  for (const k of Object.keys(list.filters))
    if (query[k]) list.filters[k] = query[k]
  if (query.group) list.groupBy = query.group
  if (query.order) list.orderBy = query.order
  if (query.completed) list.showCompleted = query.completed !== 'off'
}
