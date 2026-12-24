import dayjs from 'dayjs'
import { NOW } from './deals'

// Shared by the deal page's Tasks and Notes tabs: the vocabulary of a task
// (status, priority, due) copied from the Tasks recipe, how a due date reads,
// how tasks group by when, and how a note's text reads as plain text or HTML.

export const taskStatuses = ['Todo', 'In Progress', 'Done']
export const statusIcon = {
  Todo: 'lucide-circle',
  'In Progress': 'lucide-circle-dot',
  Done: 'lucide-circle-check',
}
export const priorities = ['High', 'Medium', 'Low']
// More bars mean higher priority; colour reinforces it and lets Low recede.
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

export const isDone = (task) => task.status === 'Done'

// A due date: the short date, the relative wording, the full date for a tip,
// and whether it is overdue or today. A finished task is never overdue.
export function dueState(task) {
  if (!task.due) return null
  const diff = dayjs(task.due).diff(NOW.startOf('day'), 'day')
  const short = dayjs(task.due).format('D MMM')
  let relative = `Due ${short}`
  if (!isDone(task)) {
    if (diff === 0) relative = 'Due today'
    else if (diff === 1) relative = 'Due tomorrow'
    else if (diff > 1) relative = `Due in ${diff} days`
    else if (diff === -1) relative = 'Overdue by 1 day'
    else relative = `Overdue by ${-diff} days`
  }
  return {
    short,
    relative,
    full: dayjs(task.due).format('dddd, D MMMM YYYY'),
    overdue: !isDone(task) && diff < 0,
    today: !isDone(task) && diff === 0,
  }
}

// What is left: how many are open, how many of those are overdue.
export function summary(tasks) {
  const open = tasks.filter((t) => !isDone(t))
  return {
    open: open.length,
    overdue: open.filter((t) => dueState(t)?.overdue).length,
  }
}

// Open tasks first by due date, undated last, finished tasks at the bottom.
export const sortTasks = (tasks) =>
  [...tasks].sort(
    (a, b) =>
      Number(isDone(a)) - Number(isDone(b)) ||
      (a.due || '9999').localeCompare(b.due || '9999'),
  )

// A note's content is plain text with line breaks, or HTML.
export function plainText(content = '') {
  if (!content.startsWith('<')) return content
  return content
    .replace(/<\/(p|li|h\d)>/g, '\n')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim()
}

// Removes a note and returns the function that puts it back, for Undo.
export function removeNote(notes, note) {
  const i = notes.indexOf(note)
  if (i < 0) return () => {}
  notes.splice(i, 1)
  return () => notes.splice(Math.min(i, notes.length), 0, note)
}
