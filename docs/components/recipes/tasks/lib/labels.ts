import { labelTheme } from './tasks'

// The labels a task can carry, as MultiSelect options. The detail page's picker
// and the New task dialog both build theirs from this.
export const labelOptions = Object.keys(labelTheme).map((l) => ({
  label: l,
  value: l,
}))
