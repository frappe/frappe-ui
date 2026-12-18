import { useRouter } from 'vue-router'
import { list, ticketById } from './tickets'

// Opens a ticket's page and remembers it as the active row, so coming back to
// the list lands on the row you left. `origin` is where it was opened from; the
// ticket page's breadcrumbs follow it.
export function useOpenTicket(origin = 'list') {
  const router = useRouter()
  return (ticket) => {
    list.active = String(ticket.id)
    list.origin = origin
    list.keyboard = false
    list.recent = [
      ticket.id,
      ...list.recent.filter((id) => id !== ticket.id),
    ].slice(0, 5)
    const t = ticketById(ticket.id)
    if (t) t.unread = false
    router.push(`/tickets/${ticket.id}`)
  }
}
