import type { ViewKey } from './types'

// One place that maps a mailbox to its URL token, list path and view key.
const FIXED = [
  'inbox',
  'starred',
  'snoozed',
  'sent',
  'drafts',
  'archive',
  'junk',
  'trash',
] as const

export function viewFromToken(token: string): ViewKey {
  if ((FIXED as readonly string[]).includes(token)) return token as ViewKey
  return `folder:${token[0].toUpperCase()}${token.slice(1)}` as ViewKey
}

export const tokenFor = (view: ViewKey) =>
  view.startsWith('folder:') ? view.slice(7).toLowerCase() : view

export const listPath = (view: ViewKey) =>
  view === 'inbox'
    ? '/'
    : view === 'search'
      ? '/search'
      : view.startsWith('folder:')
        ? `/labels/${tokenFor(view)}`
        : `/${view}`

export const threadPath = (view: ViewKey, id: string) =>
  view === 'search' ? `/search/${id}` : `/view/${tokenFor(view)}/${id}`
