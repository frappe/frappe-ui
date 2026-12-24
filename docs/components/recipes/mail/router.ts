// The mail app's routes. Every mailbox and every label is its own path.
import MailPage from './pages/MailPage.vue'
import { viewFromToken } from './suite/routes'

const page = (path: string, name: string, suite: string) => ({
  path,
  name,
  component: MailPage,
  props: { suite: viewFromToken(suite) },
})

export default [
  page('/', 'Inbox', 'inbox'),
  page('/starred', 'Starred', 'starred'),
  page('/snoozed', 'Snoozed', 'snoozed'),
  page('/sent', 'Sent', 'sent'),
  page('/drafts', 'Drafts', 'drafts'),
  page('/archive', 'Archive', 'archive'),
  page('/junk', 'Junk', 'junk'),
  page('/trash', 'Trash', 'trash'),
  page('/labels/work', 'Work', 'work'),
  page('/labels/personal', 'Personal', 'personal'),
  // Search results, and a conversation opened from them. The query rides in
  // `?q=`, so the list stays put beside the open thread.
  {
    path: '/search',
    name: 'Search',
    component: MailPage,
    props: { suite: 'search' },
  },
  {
    path: '/search/:threadId',
    name: 'Search conversation',
    component: MailPage,
    props: (route: any) => ({
      suite: 'search',
      threadId: String(route.params.threadId),
    }),
  },
  {
    // An open conversation, drawn beside or over the list.
    path: '/view/:token/:threadId',
    name: 'Conversation',
    component: MailPage,
    props: (route: any) => ({
      suite: viewFromToken(String(route.params.token)),
      threadId: String(route.params.threadId),
    }),
  },
]
