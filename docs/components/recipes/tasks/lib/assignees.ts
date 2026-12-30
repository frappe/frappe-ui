import { people } from './tasks'

// The people a task can be assigned to, as MultiSelect options. The detail
// page's picker and the New task dialog both build theirs from this.
export const assigneeOptions = people.map((p) => ({
  label: p.name,
  value: p.name,
}))
