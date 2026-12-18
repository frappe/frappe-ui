import dayjs from 'dayjs'
import { reactive } from 'vue'
import type { Message, Person, Thread } from './types'

// The two demo accounts. The sidebar's account menu switches between them.
export const ACCOUNTS: Person[] = [
  { name: 'Maya Okafor', email: 'maya@example.com' },
  { name: 'Okafor Studio', email: 'studio@example.com' },
]

// The account that is reading mail. Reactive, so the header, the compose form
// and every "is this me" check follow a switch. Anything stored in a thread takes a
// copy (`{ ...ME }`), so switching never rewrites old messages.
export const ME = reactive<Person>({ ...ACCOUNTS[0] })

export const isMe = (person: Person) =>
  person.email.toLowerCase() === ME.email.toLowerCase()

export const displayName = (person: Person) => person.name || person.email

const firstNameOf = (full: string) => {
  const [first, second] = full.split(/\s+/)
  return /^\p{L}\.?$/u.test(first) && second ? `${first} ${second}` : first
}

export const initialOf = (person: Person) =>
  (person.name || person.email).match(/\p{L}/u)?.[0] ?? '?'

// ---- Dates ---------------------------------------------------------------

// List column: "3:42 PM", "Yesterday", "12 Nov", "12 Nov 2025".
export function formatListTime(value: string, now = dayjs()) {
  const at = dayjs(value)
  if (at.isSame(now, 'day')) return at.format('h:mm A')
  if (at.isSame(now.subtract(1, 'day'), 'day')) return 'Yesterday'
  return at.format(at.isSame(now, 'year') ? 'D MMM' : 'D MMM YYYY')
}

// Thread header: "3:42 PM" today, else "Tue, 12 Nov, 3:42 PM".
export function formatMessageTime(value: string, now = dayjs()) {
  const at = dayjs(value)
  if (at.isSame(now, 'day')) return at.format('h:mm A')
  if (at.isSame(now, 'year')) return at.format('ddd, D MMM, h:mm A')
  return at.format('ddd, D MMM YYYY, h:mm A')
}

export const formatFullDateTime = (value: string) =>
  `${dayjs(value).format('dddd, D MMMM YYYY')} at ${dayjs(value).format('h:mm A')}`

export const formatSnooze = (value: string) =>
  dayjs(value).format('ddd, MMM D, h:mm A')

// ---- Date groups: Today, Yesterday, weekday, weeks ago, month -------------

const WEEKS = 3
const thisWeekOf = (now: dayjs.Dayjs) => now.startOf('day').startOf('week')
const weeksEnd = (now: dayjs.Dayjs) => thisWeekOf(now).subtract(WEEKS, 'week')

export function dateGroup(value: string, now = dayjs()): string {
  const day = dayjs(value)
  const today = now.startOf('day')
  const thisWeek = thisWeekOf(now)
  const days = thisWeek.isAfter(today.subtract(1, 'day'))
    ? today.subtract(1, 'day')
    : thisWeek
  if (!day.isBefore(days)) return `day:${day.format('YYYY-MM-DD')}`
  if (!day.isBefore(weeksEnd(now)))
    return `week:${day.startOf('week').format('YYYY-MM-DD')}`
  return day.format('YYYY-MM')
}

export function dateGroupLabel(key: string, now = dayjs()): string {
  const today = now.startOf('day')
  if (key.startsWith('day:')) {
    const day = dayjs(key.slice(4))
    if (day.isSame(today, 'day')) return 'Today'
    if (day.isSame(today.subtract(1, 'day'), 'day')) return 'Yesterday'
    return day.format('dddd')
  }
  if (key.startsWith('week:')) {
    const weeks = thisWeekOf(now).diff(dayjs(key.slice(5)), 'week')
    return weeks === 1 ? 'Last week' : `${weeks} weeks ago`
  }
  const month = dayjs(`${key}-01`)
  const end = weeksEnd(now)
  const partial = end.isSame(month, 'month') && end.isAfter(month)
  if (partial && month.isSame(now, 'month')) return 'Earlier this month'
  const name = month.format(month.year() === now.year() ? 'MMMM' : 'MMMM YYYY')
  return partial ? `Earlier in ${name}` : name
}

// ---- Snooze choices (Suite: Later today, Tomorrow, Later this week, Next week)

export type TimeChoice = { label: string; display: string; value: string }

const morningOf = (day: dayjs.Dayjs) => day.hour(9).minute(0).second(0)

function displayOf(at: dayjs.Dayjs, now: dayjs.Dayjs) {
  const days = at.startOf('day').diff(now.startOf('day'), 'day')
  if (days === 0) return at.format('h:mm A')
  if (days < 7) return at.format('ddd h:mm A')
  return at.format('ddd, MMM D, h:mm A')
}

const choice = (
  label: string,
  at: dayjs.Dayjs,
  now: dayjs.Dayjs,
): TimeChoice => ({
  label,
  display: displayOf(at, now),
  value: at.toISOString(),
})

export function snoozeChoices(now = dayjs()): TimeChoice[] {
  const weekday = now.day()
  let later: dayjs.Dayjs | null = null
  if (now.hour() < 15) later = now.hour(18).minute(0).second(0)
  else {
    const three = now.add(3, 'hour')
    const onTheHour =
      three.minute() || three.second()
        ? three.startOf('hour').add(1, 'hour')
        : three
    later = onTheHour.isAfter(now.hour(21).minute(0).second(0))
      ? null
      : onTheHour
  }
  return [
    later ? choice('Later today', later, now) : null,
    choice('Tomorrow', morningOf(now.add(1, 'day')), now),
    weekday >= 1 && weekday <= 3
      ? choice('Later this week', morningOf(now.add(2, 'day')), now)
      : null,
    weekday !== 0
      ? choice('Next week', morningOf(now.add(8 - weekday, 'day')), now)
      : null,
  ].filter((c): c is TimeChoice => !!c)
}

// ---- Thread helpers -------------------------------------------------------

export const lastMessage = (thread: Thread): Message =>
  [...thread.messages].reverse().find((m) => !m.draft) ??
  thread.messages.at(-1)!

export const threadTime = (thread: Thread) =>
  thread.messages.reduce(
    (latest, m) => (m.at > latest ? m.at : latest),
    thread.messages[0].at,
  )

export const isUnread = (thread: Thread) =>
  thread.messages.some((m) => !m.seen && !m.draft)

export const hasAttachments = (thread: Thread) =>
  thread.messages.some((m) => !!m.attachments?.length)

export const isDraftThread = (thread: Thread) =>
  thread.messages.every((m) => m.draft)

// Row name: who wrote to you, or who you wrote to in Sent and Drafts.
export function rowName(thread: Thread, outgoing: boolean): string {
  if (outgoing) {
    const to = thread.messages.at(-1)?.to ?? []
    return to.length ? to.map(displayName).join(', ') : 'To:'
  }
  const seen = new Set<string>()
  const people: Person[] = []
  let selfShown = false
  for (const m of thread.messages) {
    if (m.draft) continue
    const key = m.from.email.toLowerCase()
    if (isMe(m.from)) {
      if (selfShown) continue
      selfShown = true
    } else if (seen.has(key)) continue
    seen.add(key)
    people.push(m.from)
  }
  if (!people.length) return displayName(thread.messages[0].from)
  const several = people.length > 1
  const names = people.map((p) =>
    isMe(p) ? 'Me' : several ? firstNameOf(displayName(p)) : displayName(p),
  )
  if (names.length <= 3) return names.join(', ')
  return `${names[0]} … ${names.slice(-2).join(', ')}`
}

export function avatarPerson(thread: Thread, outgoing: boolean): Person {
  if (outgoing) return thread.messages.at(-1)?.to[0] ?? ME
  const other = [...thread.messages].reverse().find((m) => !isMe(m.from))
  return (other ?? thread.messages[0]).from
}

export function recipientsSummary(message: Message): string {
  const to = message.to
  if (!to.length) return ''
  const name = (p: Person) => (isMe(p) ? 'me' : firstNameOf(displayName(p)))
  if (to.length === 1) return `to ${name(to[0])}`
  const others = to.length - 1 + (message.cc?.length ?? 0)
  return `to ${name(to[0])} and ${others} ${others === 1 ? 'other' : 'others'}`
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export const previewOf = (message: Message) =>
  message.body.join(' ').replace(/\s+/g, ' ').trim()
