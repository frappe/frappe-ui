import { h } from 'vue'
import TicketAssignee from '../components/TicketAssignee.vue'
import { agents } from './tickets'

// The people in every assignee menu, written once so each menu shows them the
// same way: the avatar in the icon slot, and the dashed empty avatar for
// Unassigned.
export const personIcon = (name) => () =>
  h(TicketAssignee, { name, size: 'xs' })

export function assigneeOptions({ selected, onPick, unassigned = true }) {
  return [
    ...(unassigned
      ? [
          {
            label: 'Unassigned',
            icon: personIcon(''),
            selected: selected === '' || selected === 'Unassigned',
            onClick: () => onPick(''),
          },
        ]
      : []),
    ...agents.map((a) => ({
      label: a.name,
      icon: personIcon(a.name),
      selected: selected === a.name,
      onClick: () => onPick(a.name),
    })),
  ]
}
