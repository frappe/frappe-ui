import {
  dueGroups,
  labelTheme,
  list,
  priorities,
  priorityIcon,
  projectIconOf,
  projectNames,
  statusIcon,
  statusLabel,
  statuses,
} from './tasks'

// What each filter offers, shared by the Filter menu and the inline buttons.
export const fieldIcon = {
  status: 'lucide-loader',
  priority: 'lucide-flag',
  project: 'lucide-folder',
  label: 'lucide-tag',
  due: 'lucide-calendar',
}
export const fieldValues = {
  status: () =>
    statuses.map((v) => ({
      value: v,
      label: statusLabel(v),
      icon: statusIcon[v],
    })),
  priority: () =>
    priorities.map((v) => ({ value: v, label: v, icon: priorityIcon[v] })),
  project: () =>
    projectNames.map((v) => ({ value: v, label: v, icon: projectIconOf(v) })),
  label: () => Object.keys(labelTheme).map((v) => ({ value: v, label: v })),
  due: () => dueGroups.map((v) => ({ value: v, label: v })),
}

// Picking the active value again clears that filter.
export const toggleFilter = (field, value) =>
  (list.filters[field] = list.filters[field] === value ? '' : value)

// The menu entries for one field, with the active value marked.
export const valueOptions = (field) =>
  fieldValues[field]().map((v) => ({
    label: v.label,
    icon: v.icon,
    selected: list.filters[field] === v.value,
    onClick: () => toggleFilter(field, v.value),
  }))
