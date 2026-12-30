import dayjs from 'dayjs'
import { ME } from './format'
import type {
  Attachment,
  Category,
  Mailbox,
  Message,
  Person,
  Thread,
} from './types'

// Every time is an offset from now, so the date groups (Today, Yesterday, the
// weekday, Last week) read right whichever day the recipe is opened.
const ago = (minutes: number) =>
  dayjs().subtract(minutes, 'minute').toISOString()
const DAY = 24 * 60
const fromNow = (minutes: number) =>
  dayjs().add(minutes, 'minute').toISOString()

const p = (name: string, email: string): Person => ({ name, email })

const priya = p('Priya Nair', 'priya.nair@example.com')
const tom = p('Tom Becker', 'tom.becker@example.com')
const grace = p('Grace Liu', 'grace.liu@example.com')
const leo = p('Leo Nakamura', 'leo.nakamura@example.com')
const nadia = p('Nadia Osei', 'nadia.osei@example.com')
const marcus = p('Marcus Feng', 'marcus.feng@example.com')
const dana = p('Dana Whitfield', 'dana.whitfield@example.com')
const victor = p('Victor Alvarez', 'victor.alvarez@example.com')
const elena = p('Elena Fischer', 'elena.fischer@example.com')
const billing = p('Fieldworks Billing', 'billing@example.com')
const travel = p('Skyline Travel', 'bookings@example.com')
const digest = p('Frappe Friday Digest', 'digest@example.com')
const product = p('Product Updates', 'updates@example.com')
const offers = p('Brightwave Offers', 'offers@example.com')
const security = p('Account Security', 'security@example.com')

let seq = 0
function msg(
  from: Person,
  minutesAgo: number,
  body: string[],
  opts: {
    to?: Person[]
    cc?: Person[]
    seen?: boolean
    attachments?: Attachment[]
    draft?: boolean
  } = {},
): Message {
  return {
    id: `m${++seq}`,
    from,
    to: opts.to ?? [from.email === ME.email ? priya : ME],
    cc: opts.cc,
    at: ago(minutesAgo),
    body,
    attachments: opts.attachments,
    seen: opts.seen ?? true,
    draft: opts.draft,
  }
}

function thread(
  id: string,
  mailbox: Mailbox,
  subject: string,
  messages: Message[],
  opts: {
    category?: Category
    starred?: boolean
    snoozedUntil?: string | null
    folders?: string[]
  } = {},
): Thread {
  return {
    id,
    mailbox,
    category: opts.category ?? 'primary',
    starred: opts.starred ?? false,
    snoozedUntil: opts.snoozedUntil ?? null,
    folders: opts.folders ?? [],
    subject,
    messages,
  }
}

const xlsx = (name: string, size: number): Attachment => ({
  name,
  type: 'sheet',
  size,
})
const pdf = (name: string, size: number): Attachment => ({
  name,
  type: 'pdf',
  size,
})
const img = (name: string, size: number): Attachment => ({
  name,
  type: 'image',
  size,
})
const doc = (name: string, size: number): Attachment => ({
  name,
  type: 'doc',
  size,
})
const zip = (name: string, size: number): Attachment => ({
  name,
  type: 'zip',
  size,
})

// ---- The default mailbox ---------------------------------------------------

// Messages hold the people they were written by, so every export hands out a copy:
// a later account switch must not rewrite a message that is already in a mailbox.
const snap = <T>(value: T): T => JSON.parse(JSON.stringify(value))

export const baseThreads = (): Thread[] => snap(buildBase())
export const longTextThreads = (): Thread[] =>
  snap(buildLong(buildBase(), LONG_SUBJECT))
export const manyThreads = (): Thread[] => snap(buildMany(buildBase()))

function buildBase(): Thread[] {
  seq = 0
  return [
    // Unread, three messages, an attachment on the newest one.
    thread(
      'q3-budget',
      'inbox',
      'Q3 budget review: numbers attached',
      [
        msg(priya, 2 * DAY + 90, [
          'Hi Maya,',
          'I am pulling together the Q3 budget review for Thursday. Could you send the current headcount plan and the contractor spend so far?',
          'Thanks,\nPriya',
        ]),
        msg(
          ME,
          2 * DAY,
          [
            'Hi Priya,',
            'Headcount plan is in the shared drive. I will send contractor spend after I reconcile it with the invoices.',
            'Maya',
          ],
          { to: [priya] },
        ),
        msg(
          priya,
          25,
          [
            'Thanks Maya. Here is the working copy with your contractor lines filled in, plus Dana’s forecast notes.',
            'Two things to check before Thursday: the Lisbon offsite is double counted in travel, and the design contractor rate is still last year’s.',
            'Can you confirm by end of day tomorrow?',
          ],
          {
            seen: false,
            cc: [dana],
            attachments: [
              xlsx('Q3-budget-review.xlsx', 84_000),
              pdf('forecast-notes.pdf', 312_000),
            ],
          },
        ),
      ],
      { folders: ['Work'] },
    ),
    // Unread, one message.
    thread('lunch', 'inbox', 'Lunch on Thursday?', [
      msg(
        tom,
        62,
        [
          'Hey Maya,',
          'A few of us are going to the noodle place near the station on Thursday around 12:30. Want to join? Happy to book a table for six if you are in.',
          'Tom',
        ],
        { seen: false },
      ),
    ]),
    // Read, invoice attachment, a Work folder chip.
    thread(
      'invoice-2043',
      'inbox',
      'Invoice #2043 from Fieldworks',
      [
        msg(
          billing,
          190,
          [
            'Hello Maya,',
            'Your invoice #2043 for the period ending 30 November is attached. The total is $600.00, due on 1 January.',
            'No action is needed if you are on auto-pay. Otherwise you can pay from the billing page.',
          ],
          { attachments: [pdf('invoice-2043.pdf', 148_000)] },
        ),
      ],
      { category: 'updates', folders: ['Work'] },
    ),
    // A long, read thread: older messages fold into "N more messages".
    thread(
      'onboarding-notes',
      'inbox',
      'Onboarding call notes',
      [
        msg(grace, 9 * DAY, [
          'Hi Maya,',
          'Thanks for the walkthrough today. Sharing my notes below and the two questions the team still has about role permissions.',
          'Grace',
        ]),
        msg(
          ME,
          9 * DAY - 40,
          [
            'Hi Grace,',
            'Glad it helped. Role permissions are set per workspace, not per project. I will confirm the second question with Leo.',
            'Maya',
          ],
          { to: [grace] },
        ),
        msg(grace, 8 * DAY, [
          'That works. One more: can guests be limited to a single folder?',
        ]),
        msg(
          ME,
          8 * DAY - 25,
          [
            'Yes, share the folder with them as a guest and they will only see that folder.',
          ],
          { to: [grace] },
        ),
        msg(grace, 6 * DAY, [
          'Perfect. We tried it with two guests and it behaved as you described.',
          'The only oddity: the guest banner says “Limited access” even after we upgraded one of them to member.',
        ]),
        msg(
          ME,
          6 * DAY - 70,
          [
            'Thanks for flagging the banner. I have passed it on to the team and will let you know when it is fixed.',
          ],
          { to: [grace] },
        ),
        msg(grace, 300, [
          'Quick update from our side: we are rolling this out to the whole sales team next week.',
          'Could we get a 20 minute slot with you on Monday to cover the admin settings?',
          'Grace',
        ]),
      ],
      { folders: ['Work'] },
    ),
    // Yesterday, starred, two messages.
    thread(
      'settings-review',
      'inbox',
      'Design review: new settings page',
      [
        msg(leo, DAY + 200, [
          'Hi Maya,',
          'I put the new settings page in the design file. The main change is that notifications now live under Account, not in a separate tab.',
          'Would love your eyes before Friday.',
        ]),
        msg(
          ME,
          DAY + 40,
          [
            'Looks good, Leo. I would keep the mail and calendar toggles together on one row. Left a few comments in the file.',
          ],
          { to: [leo] },
        ),
      ],
      { starred: true, folders: ['Work'] },
    ),
    // Yesterday, three attachments (two chips and a +1).
    thread(
      'lisbon-flight',
      'inbox',
      'Your flight to Lisbon is confirmed',
      [
        msg(
          travel,
          DAY + 420,
          [
            'Hello Maya,',
            'Your booking is confirmed. Your e-tickets, boarding pass and the baggage guide are attached.',
            'Check-in opens 24 hours before departure.',
          ],
          {
            attachments: [
              pdf('itinerary-LIS-0412.pdf', 220_000),
              pdf('boarding-pass.pdf', 96_000),
              img('baggage-guide.png', 540_000),
            ],
          },
        ),
      ],
      { category: 'updates', folders: ['Personal'] },
    ),
    thread(
      'editor-feedback',
      'inbox',
      'Feedback on the new editor',
      [
        msg(nadia, 2 * DAY + 180, [
          'Hi folks,',
          'The new editor is a big improvement, especially the tables. One small thing: the slash menu sometimes opens off-screen near the bottom of the page.',
          'Not urgent. Thanks for the great work.',
        ]),
      ],
      { folders: ['Work'] },
    ),
    thread('standup', 'inbox', 'Can we move standup to 10:15?', [
      msg(
        marcus,
        3 * DAY + 60,
        [
          'Morning,',
          'The design sync keeps running over into standup. Can we move standup to 10:15 for the rest of the week?',
        ],
        { cc: [tom, leo] },
      ),
      msg(
        ME,
        3 * DAY + 20,
        ['Fine by me. I will update the calendar invite.'],
        {
          to: [marcus],
        },
      ),
    ]),
    thread('welcome-victor', 'inbox', 'Welcome to the team, Victor!', [
      msg(
        elena,
        6 * DAY + 100,
        [
          'Hi all,',
          'Please join me in welcoming Victor Alvarez, who is joining us as a product designer. He starts on Monday and sits with the design team.',
          'Elena',
        ],
        { to: [ME, priya, leo, grace] },
      ),
    ]),
    thread('parking', 'inbox', 'Parking permit renewal', [
      msg(p('Facilities Desk', 'facilities@example.com'), 7 * DAY + 30, [
        'Hello,',
        'Parking permits for next year are open for renewal. Reply to this email with your vehicle details before the end of the month.',
      ]),
    ]),
    thread(
      'frappe-friday',
      'inbox',
      'Frappe Friday: what shipped this week',
      [
        msg(digest, 8 * DAY + 500, [
          'This week: faster search, saved views and a rebuilt mail composer.',
          'Read the full notes on the community forum.',
        ]),
      ],
      { category: 'forums' },
    ),
    thread(
      'weekly-digest',
      'inbox',
      'Weekly product digest',
      [
        msg(
          product,
          9 * DAY + 600,
          [
            'Here is what changed in your workspace this week: 12 new documents, 4 comments and 1 invitation accepted.',
          ],
          { seen: false },
        ),
      ],
      { category: 'updates' },
    ),
    thread(
      'signin',
      'inbox',
      'New sign-in from Chrome on macOS',
      [
        msg(security, 10 * DAY + 80, [
          'We noticed a new sign-in to your account from Chrome on macOS. If this was you, no action is needed.',
          'If not, reset your password and review active sessions.',
        ]),
      ],
      { category: 'updates' },
    ),
    thread(
      'annual-plans',
      'inbox',
      '20% off annual plans this week',
      [
        msg(
          offers,
          15 * DAY + 100,
          [
            'Switch to an annual plan before Friday and save 20%. Questions? Just reply to this email.',
          ],
          { seen: false },
        ),
      ],
      { category: 'promotions' },
    ),
    thread(
      'webinar',
      'inbox',
      'You are invited: automation webinar',
      [
        msg(
          offers,
          17 * DAY + 200,
          [
            'Join our 30 minute live session on building no-code automations, with time for questions at the end.',
          ],
          { seen: false },
        ),
      ],
      { category: 'promotions' },
    ),
    thread(
      'contract',
      'inbox',
      'Contract renewal: signed copy',
      [
        msg(
          dana,
          45 * DAY,
          [
            'Hi Maya,',
            'Attached is the signed renewal for the design contractor. Please file it and let finance know the new rate starts next quarter.',
          ],
          {
            attachments: [
              pdf('contractor-renewal-signed.pdf', 402_000),
              doc('rate-card.docx', 38_000),
            ],
          },
        ),
      ],
      { folders: ['Work'] },
    ),
    thread(
      'trip-photos',
      'inbox',
      'Photos from the offsite',
      [
        msg(
          tom,
          100 * DAY,
          [
            'Here is the shared album from the offsite. Sorry for the late upload.',
          ],
          {
            attachments: [zip('offsite-photos.zip', 18_400_000)],
          },
        ),
      ],
      { folders: ['Personal'] },
    ),

    // Social: one unread.
    thread(
      'social-connect',
      'inbox',
      'Ayo Bello wants to connect',
      [
        msg(
          p('Orbit Network', 'hello@orbit.example.com'),
          3 * 60,
          [
            'Ayo Bello, product designer at Northwind, would like to add you to their network.',
          ],
          { seen: false },
        ),
      ],
      { category: 'social' },
    ),
    thread(
      'social-album',
      'inbox',
      'New photos in the Lisbon trip album',
      [
        msg(p('Orbit Photos', 'photos@orbit.example.com'), DAY + 400, [
          'Tom added 24 photos to the Lisbon trip album.',
        ]),
      ],
      { category: 'social' },
    ),
    thread(
      'social-meetup',
      'inbox',
      'Rooftop meetup this Saturday',
      [
        msg(p('Orbit Events', 'events@orbit.example.com'), 4 * DAY, [
          'Design Circle is meeting on the rooftop this Saturday at 5 pm. 18 people are going.',
        ]),
      ],
      { category: 'social' },
    ),

    // Snoozed: back in the inbox when the time comes.
    thread(
      'accounting',
      'inbox',
      'Follow up with accounting about the Q3 close',
      [
        msg(dana, DAY + 30, [
          'Hi Maya,',
          'Accounting needs the final contractor numbers before they can close Q3. Can you send them once Priya signs off the budget?',
        ]),
      ],
      { snoozedUntil: fromNow(16 * 60), folders: ['Work'] },
    ),
    thread(
      'domain-renewal',
      'inbox',
      'Domain renewal reminder',
      [
        msg(p('Registrar', 'noreply@example.com'), 4 * DAY, [
          'Your domain is due for renewal in 30 days. Renew now to keep your site online.',
        ]),
      ],
      { category: 'updates', snoozedUntil: fromNow(5 * DAY) },
    ),

    // Sent.
    thread('intro-victor', 'sent', 'Intro: Maya and Victor', [
      msg(
        ME,
        5 * 60,
        [
          'Hi Victor,',
          'Welcome aboard. I lead the mail work here and would be glad to walk you through how we review designs. Free for 20 minutes on Wednesday?',
          'Maya',
        ],
        { to: [victor] },
      ),
    ]),
    thread('meeting-notes', 'sent', 'Meeting notes from Tuesday', [
      msg(
        ME,
        3 * DAY + 400,
        [
          'Hi all,',
          'Notes and the action list from Tuesday are attached. Please add anything I missed.',
          'Maya',
        ],
        {
          to: [priya, leo, tom],
          attachments: [doc('tuesday-notes.docx', 52_000)],
        },
      ),
    ]),
    thread('thanks-update', 'sent', 'Thanks for the update', [
      msg(
        ME,
        12 * DAY,
        ['Thanks for the update, Nadia. That unblocks us.', 'Maya'],
        { to: [nadia] },
      ),
    ]),

    // Drafts.
    thread('proposal-draft', 'drafts', 'Proposal outline for the redesign', [
      msg(
        ME,
        DAY + 600,
        [
          'Hi Elena,',
          'Here is a first outline of the redesign proposal: goals, scope, timeline and what we need from your team.',
        ],
        { to: [elena], draft: true },
      ),
    ]),

    // Archive.
    thread(
      'retro',
      'archive',
      'Retro action items',
      [
        msg(marcus, 20 * DAY, [
          'Action items from the retro: tighten the review checklist, and cut the weekly sync to 25 minutes.',
        ]),
      ],
      { folders: ['Work'] },
    ),
    thread('thank-you', 'archive', 'Thank you for the intro', [
      msg(nadia, 30 * DAY, [
        'Thanks for introducing me to Grace. We spoke yesterday and it went really well.',
      ]),
    ]),

    // Junk and Trash.
    thread('prize', 'junk', 'You have won a prize: claim it now', [
      msg(p('Rewards Team', 'win@example.com'), 2 * DAY, [
        'Congratulations. Click the link to claim your reward within 24 hours.',
      ]),
    ]),
    thread('verify', 'junk', 'Verify your account immediately', [
      msg(p('Support', 'verify-now@example.com'), 5 * DAY, [
        'Your account will be closed unless you confirm your details today.',
      ]),
    ]),
    thread('old-quote', 'trash', 'Old quote (superseded)', [
      msg(victor, 40 * DAY, [
        'This quote has been replaced by the revised version sent last week.',
      ]),
    ]),
  ]
}

// ---- Long text -------------------------------------------------------------

const longName = p(
  'Alexandra Montgomery-Featherstonehaugh (Operations, Northern Region)',
  'alexandra.montgomery-featherstonehaugh@example.com',
)

function longThread(): Thread {
  const turns: Message[] = []
  const who = [longName, ME, priya, ME, tom, ME]
  for (let i = 0; i < 18; i++) {
    const from = i === 17 ? longName : who[i % who.length]
    const to = isMeEmail(from) ? [longName] : [ME]
    turns.push(
      msg(
        from,
        (18 - i) * 3 * 60 + 40,
        [
          `Update ${i + 1}: the vendor shortlist for the Lisbon offsite now has three options, each with a different rate for the conference room, catering and the evening transport back to the hotel.`,
          'Please compare the options in the sheet before Friday’s call and note any dietary requirements for the catering order. Anything missing at that point will be added to the waitlist.',
        ],
        {
          to,
          seen: i < 17,
          attachments:
            i === 17
              ? [
                  xlsx(
                    'Lisbon-offsite-vendor-comparison-final-v7-reviewed-by-finance-and-operations.xlsx',
                    96_000,
                  ),
                  pdf(
                    'catering-menu-options-and-dietary-requirements-summary.pdf',
                    480_000,
                  ),
                ]
              : undefined,
        },
      ),
    )
  }
  return thread(
    'long-thread',
    'inbox',
    'Re: Re: Fwd: Quarterly planning offsite logistics, vendor shortlist and the revised budget for the Lisbon trip — please review everything before Friday’s call',
    turns,
    { starred: true, folders: ['Work', 'Personal'] },
  )
}

const isMeEmail = (person: Person) => person.email === ME.email

const LONG_SUBJECT =
  'Q3 budget review: headcount plan, contractor spend, the Lisbon offsite line and the design contractor rate, all in one place'

function buildLong(base: Thread[], subject: string): Thread[] {
  const first = base[0]
  first.subject = subject
  first.messages.forEach((m) => {
    if (m.from.email !== ME.email)
      m.from = { ...m.from, name: longName.name, email: longName.email }
  })
  base.unshift(longThread())
  base.splice(
    2,
    0,
    thread(
      'long-sender',
      'inbox',
      'A subject line that keeps going well past the width of the list so it has to be cut with an ellipsis',
      [
        msg(
          longName,
          14,
          [
            'Hello, this is a very long first line meant to check that the preview is cut cleanly and never pushes the date or the row actions out of their column, even on a narrow list.',
          ],
          {
            seen: false,
            attachments: [
              pdf(
                'a-very-long-attachment-file-name-for-the-quarterly-planning-pack-final.pdf',
                1_200_000,
              ),
            ],
          },
        ),
      ],
      { folders: ['Work', 'Personal'] },
    ),
  )
  return base
}

// ---- Many items ------------------------------------------------------------

const FIRST = [
  'Aiko',
  'Ben',
  'Chidi',
  'Dara',
  'Esme',
  'Farid',
  'Gita',
  'Hugo',
  'Ines',
  'Jonas',
  'Kavya',
  'Liam',
  'Mina',
  'Noor',
  'Omar',
  'Pia',
  'Quinn',
  'Rosa',
  'Sven',
  'Tala',
]
const LAST = [
  'Adler',
  'Bose',
  'Castro',
  'Dube',
  'Ek',
  'Frost',
  'Gill',
  'Hale',
  'Ito',
  'Jain',
  'Kerr',
  'Lund',
  'Mehta',
  'Nair',
  'Ortiz',
  'Park',
  'Reyes',
  'Sato',
  'Tran',
  'Voss',
]
const SUBJECTS = [
  'Weekly sync notes',
  'Updated project timeline',
  'Question about the release',
  'Re: Contract draft',
  'Customer feedback roundup',
  'Reminder: expense reports due',
  'Can you review this PR?',
  'Meeting moved to Friday',
  'New hire paperwork',
  'Quarterly goals check-in',
  'Roadmap review',
  'Support escalation: ticket 4821',
  'Invoice reminder',
  'Team offsite agenda',
  'Access request for the shared drive',
  'Slides for Monday',
]
const BODY =
  'Hi, a quick note on this one. Let me know if you need anything from my side before the end of the week and I will get it over to you.'

function buildMany(base: Thread[]): Thread[] {
  const extra: Thread[] = []
  // Primary and Updates are mostly unread (past 99), Promotions has a few,
  // Social none, Forums none.
  const CYCLE: Category[] = [
    'primary',
    'updates',
    'primary',
    'updates',
    'primary',
    'updates',
    'primary',
    'updates',
    'forums',
    'primary',
    'updates',
    'primary',
    'updates',
    'promotions',
    'primary',
    'updates',
    'social',
    'primary',
    'updates',
    'forums',
  ]
  const quota: Partial<Record<Category, number>> = { promotions: 6, social: 0 }
  const given: Partial<Record<Category, number>> = {}
  for (let i = 0; i < 300; i++) {
    const from = p(
      `${FIRST[i % FIRST.length]} ${LAST[(i * 7) % LAST.length]}`,
      `${FIRST[i % FIRST.length].toLowerCase()}.${LAST[(i * 7) % LAST.length].toLowerCase()}@example.com`,
    )
    const minutes = 120 + (i * 17 * 60) / 4 + (i % 5) * 31
    const cat = CYCLE[i % CYCLE.length]
    const unread =
      cat === 'primary' || cat === 'updates'
        ? i % 10 !== 9
        : (given[cat] = (given[cat] ?? 0) + 1) <= (quota[cat] ?? 0)
    extra.push(
      thread(
        `gen-${i}`,
        'inbox',
        `${SUBJECTS[i % SUBJECTS.length]} #${i + 1}`,
        [
          msg(from, minutes, [BODY], {
            seen: !unread,
            attachments:
              i % 9 === 0
                ? [pdf(`notes-${i + 1}.pdf`, 90_000 + i * 700)]
                : undefined,
          }),
        ],
        {
          category: cat,
          starred: i % 23 === 0,
          folders: i % 6 === 0 ? ['Work'] : [],
        },
      ),
    )
  }
  return [...base, ...extra]
}

// ---- The second account: Okafor Studio's shared mailbox -------------------------

function buildStudio(): Thread[] {
  seq = 0
  const ines = p('Ines Duarte', 'ines.duarte@example.org')
  const hamza = p('Hamza Qureshi', 'hamza@example.org')
  const june = p('June Holloway', 'june.holloway@example.org')
  const kofi = p('Kofi Mensah', 'kofi.mensah@example.org')
  const printer = p('Printworks', 'orders@example.com')
  const bank = p('Northgate Bank', 'alerts@example.com')
  const events = p('Design Week', 'hello@example.com')
  const jobs = p('Studio Jobs Board', 'jobs@example.com')

  return [
    thread(
      'brand-quote',
      'inbox',
      'Quote for the brand refresh',
      [
        msg(ines, 3 * DAY + 120, [
          'Hello,',
          'We would like a quote for a full brand refresh: logo, colour system and a one page guideline. Target launch is early March.',
          'Ines',
        ]),
        msg(
          ME,
          3 * DAY,
          [
            'Hi Ines,',
            'Thanks for reaching out. I will send a scoped quote by Friday. Could you share the current logo files?',
            'Okafor Studio',
          ],
          { to: [ines] },
        ),
        msg(
          ines,
          40,
          [
            'Logo files attached. We also have an older style guide that may help.',
          ],
          {
            seen: false,
            attachments: [
              zip('logo-files.zip', 6_200_000),
              pdf('style-guide-2022.pdf', 1_400_000),
            ],
          },
        ),
      ],
      { folders: ['Work'] },
    ),
    thread(
      'poster-proof',
      'inbox',
      'Poster proof for approval',
      [
        msg(
          printer,
          95,
          [
            'Your poster proof is ready. Please check the colours and the bleed, then approve it so we can start the print run.',
          ],
          { seen: false, attachments: [pdf('poster-proof-v2.pdf', 2_100_000)] },
        ),
      ],
      { folders: ['Work'] },
    ),
    thread(
      'workshop-booking',
      'inbox',
      'Booking a half-day workshop in January',
      [
        msg(
          hamza,
          5 * 60,
          [
            'Hi team,',
            'We are planning a half-day design workshop for 14 people in January. Do you have two dates open in the second week?',
            'Hamza',
          ],
          { seen: false },
        ),
      ],
    ),
    thread(
      'invoice-reminder',
      'inbox',
      'Invoice 118 is overdue',
      [
        msg(
          ME,
          DAY + 300,
          [
            'Hi June,',
            'A friendly reminder that invoice 118 was due on 5 December. Let us know if you need it re-sent.',
            'Okafor Studio',
          ],
          { to: [june] },
        ),
        msg(june, DAY + 60, [
          'Sorry about that, it slipped past us. Paying this afternoon.',
        ]),
      ],
      { starred: true, folders: ['Work'] },
    ),
    thread(
      'portfolio-feedback',
      'inbox',
      'Portfolio feedback',
      [
        msg(kofi, 4 * DAY, [
          'Thank you for the review last week. I reworked the case studies the way you suggested and trimmed the intro.',
          'Would you have ten minutes to look at the new order?',
        ]),
      ],
      { folders: ['Personal'] },
    ),
    thread(
      'card-alert',
      'inbox',
      'A payment of $240.00 was made',
      [
        msg(bank, 6 * DAY, [
          'A payment of $240.00 to Printworks was made from your business account ending 4821.',
        ]),
      ],
      { category: 'updates' },
    ),
    thread(
      'design-week',
      'inbox',
      'Design Week: early-bird tickets close Friday',
      [
        msg(events, 8 * DAY, [
          'Early-bird tickets for Design Week close this Friday. Studios save 30% on groups of four.',
        ]),
      ],
      { category: 'promotions' },
    ),
    thread(
      'jobs-digest',
      'inbox',
      'Three new freelancers match your brief',
      [
        msg(jobs, 12 * DAY, [
          'Three freelance illustrators match the brief you posted. Review their portfolios on the board.',
        ]),
      ],
      { category: 'forums' },
    ),
    thread(
      'social-follow',
      'inbox',
      'Kofi Mensah started following Okafor Studio',
      [
        msg(
          p('Orbit Network', 'hello@orbit.example.com'),
          2 * DAY,
          ['Kofi Mensah is now following Okafor Studio.'],
          { seen: false },
        ),
      ],
      { category: 'social' },
    ),
    thread(
      'social-circle',
      'inbox',
      'Design Circle: January meetup',
      [
        msg(p('Orbit Events', 'events@orbit.example.com'), 5 * DAY, [
          'Design Circle meets again on 14 January. RSVP to hold a seat.',
        ]),
      ],
      { category: 'social' },
    ),
    thread(
      'followup-later',
      'inbox',
      'Follow up on the workshop budget',
      [
        msg(hamza, DAY + 30, [
          'Could you send a rough budget for the workshop before we confirm the dates?',
        ]),
      ],
      { snoozedUntil: fromNow(18 * 60), folders: ['Work'] },
    ),

    thread('quote-sent', 'sent', 'Scoped quote: brand refresh', [
      msg(
        ME,
        4 * 60,
        [
          'Hi Ines,',
          'The scoped quote is attached. It covers the logo, the colour system and the one page guideline, with two rounds of changes.',
          'Okafor Studio',
        ],
        { to: [ines], attachments: [pdf('quote-brand-refresh.pdf', 180_000)] },
      ),
    ]),
    thread('thanks-kofi', 'sent', 'Re: Portfolio feedback', [
      msg(
        ME,
        6 * DAY,
        [
          'Happy to. Send it over and I will look on Thursday.',
          'Okafor Studio',
        ],
        { to: [kofi] },
      ),
    ]),
    thread('workshop-draft', 'drafts', 'Workshop proposal', [
      msg(
        ME,
        DAY + 500,
        [
          'Hi Hamza,',
          'Here is a short outline of the workshop: goals, agenda and what we need from your team.',
        ],
        { to: [hamza], draft: true },
      ),
    ]),
    thread(
      'old-brief',
      'archive',
      'Brief for the packaging project',
      [
        msg(june, 25 * DAY, [
          'The packaging project is wrapped. Thanks for the quick turnaround on the final files.',
        ]),
      ],
      { folders: ['Work'] },
    ),
    thread('spam-seo', 'junk', 'Rank #1 on search in 7 days', [
      msg(p('SEO Boost', 'boost@example.com'), 3 * DAY, [
        'We can put your site at the top of search in seven days. Reply for a free audit.',
      ]),
    ]),
    thread('old-invoice', 'trash', 'Invoice 097 (duplicate)', [
      msg(ME, 30 * DAY, ['Duplicate of invoice 096, please ignore.'], {
        to: [june],
      }),
    ]),
  ]
}

export type DatasetKey = 'base' | 'long' | 'many'

// The second account's mailbox, in the same states as the first.
export function studioThreads(kind: DatasetKey = 'base'): Thread[] {
  const base = buildStudio()
  if (kind === 'long')
    return snap(
      buildLong(
        base,
        'Quote for the brand refresh: logo, colour system, guideline, two rounds of changes, the print budget and the launch timeline in one thread',
      ),
    )
  if (kind === 'many') return snap(buildMany(base))
  return snap(base)
}
