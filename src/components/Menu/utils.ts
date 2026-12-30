import type {
  MenuGroupOption,
  MenuItem,
  MenuOption,
  MenuOptions,
  MenuTheme,
} from './types'

/**
 * Group object after normalization: conditions applied, themes and
 * selection flags resolved, implicit groups materialized.
 */
export type NormalizedMenuGroup = MenuGroupOption & {
  options: MenuOption[]
}

export const menuClasses = {
  content:
    'menu-content z-[100] min-w-40 max-w-[var(--menu-max-width,none)] max-h-[--reka-popper-available-height] overflow-y-auto divide-y divide-outline-elevation-2 rounded-6 bg-surface-elevation-2 shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none',
  // The 1px gap keeps a highlighted row and a selected row next to it visibly separate.
  group: 'flex flex-col gap-px p-1.5',
  groupLabel:
    'flex h-7 items-center px-2 text-sm font-medium leading-tighter text-ink-gray-4',
  itemIcon: 'size-4 shrink-0',
  itemIconPlaceholder: 'size-4 shrink-0',
  chevronIcon: 'size-4 shrink-0',
  menuItem:
    'cursor-pointer rounded-4 outline-none data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed',
} as const

export function isMenuGroupOption(item: MenuItem): item is MenuGroupOption {
  return 'group' in item && ('options' in item || 'items' in item)
}

// These fire from computeds on every recompute; warn once per message, not
// once per offending row per render.
const warned = new Set<string>()

/**
 * The `--menu-max-width` styling hook as resolved on the trigger. Menu content
 * is portaled out of the trigger's subtree, so a value set on the trigger or an
 * ancestor does not inherit into it: the menu copies it onto its content.
 * A trigger component's `$el` can be a text or comment node before its element,
 * as in reka's `useForwardExpose`.
 */
export function readMenuMaxWidth(
  node: Element | CharacterData | null | undefined,
) {
  const el = node instanceof Element ? node : node?.nextElementSibling
  if (!el) return undefined
  const value = getComputedStyle(el).getPropertyValue('--menu-max-width')
  return value.trim() || undefined
}

export function warnRemoved(message: string) {
  if (!import.meta.env.DEV || warned.has(message)) return
  warned.add(message)
  console.warn(message)
}

function resolveGroupChildren(group: MenuGroupOption): MenuOption[] {
  if (!group.options && (group as any).items) {
    warnRemoved(
      '[Menu] `{ group, items }` is not supported; this group will not render. Rename `items` to `options`.',
    )
  }

  return group.options ?? []
}

export function isMenuSwitchOption(item: MenuOption) {
  return item.switch === true
}

export function isMenuSubmenuOption(item: MenuOption) {
  return Array.isArray(item.submenu)
}

function shouldRenderOption(option: MenuOption) {
  if ('component' in option && option.component) {
    warnRemoved(
      '[Menu] `component:` rows are not supported; the row renders as a plain action. Use `slots: { item: fn }` for a full-row replacement.',
    )
  }
  return option.condition ? option.condition() : true
}

function normalizeTheme(theme?: MenuTheme): MenuTheme {
  return theme ?? 'gray'
}

export function normalizeMenuOption(option: MenuOption): MenuOption {
  return {
    ...option,
    theme: normalizeTheme(option.theme),
    selected: Boolean(option.selected),
  }
}

function normalizeGroupItems(items: MenuOption[]) {
  return (items || [])
    .filter(Boolean)
    .filter(shouldRenderOption)
    .map(normalizeMenuOption)
}

export function normalizeMenuOptions(
  options: MenuOptions = [],
): NormalizedMenuGroup[] {
  const groups: NormalizedMenuGroup[] = []
  let currentGroup: NormalizedMenuGroup | null = null
  let implicitGroupIndex = 0

  function flushCurrentGroup() {
    if (!currentGroup || !currentGroup.options.length) {
      currentGroup = null
      return
    }

    groups.push(currentGroup)
    currentGroup = null
  }

  for (const [index, item] of options.entries()) {
    if (!item) continue

    if (isMenuGroupOption(item)) {
      flushCurrentGroup()

      const visibleItems = normalizeGroupItems(resolveGroupChildren(item))

      if (!visibleItems.length) continue

      const { items: _legacyItems, ...rest } = item

      groups.push({
        ...rest,
        key: item.key ?? index,
        options: visibleItems,
      })
      continue
    }

    if (!shouldRenderOption(item)) {
      continue
    }

    if (!currentGroup) {
      currentGroup = {
        key: `implicit-${implicitGroupIndex++}`,
        group: '',
        hideLabel: true,
        options: [],
      }
    }

    currentGroup.options.push(normalizeMenuOption(item))
  }

  flushCurrentGroup()

  return groups
}

export function groupHasIcons(group: NormalizedMenuGroup) {
  return group.options.some((item) => Boolean(item.icon))
}

export function getMenuIconColor(item: {
  disabled?: boolean
  theme?: MenuTheme
}) {
  if (item.disabled) return 'text-ink-gray-4'
  return item.theme === 'red' ? 'text-ink-red-7' : 'text-ink-gray-6'
}

export function getMenuTextColor(item: {
  disabled?: boolean
  theme?: MenuTheme
}) {
  if (item.disabled) return 'text-ink-gray-4'
  return item.theme === 'red' ? 'text-ink-red-7' : 'text-ink-gray-7'
}

export function getMenuBackgroundColor(item: {
  theme?: MenuTheme
  switch?: boolean
}) {
  if (item.theme === 'red') {
    return 'focus:bg-surface-red-3 data-[highlighted]:bg-surface-red-3 data-[state=open]:bg-surface-red-3'
  }

  const highlight =
    'focus:bg-surface-alpha-gray-2 data-[highlighted]:bg-surface-alpha-gray-2 data-[state=open]:bg-surface-alpha-gray-2'

  // `checked` on a switch row means that the switch is on, not that the row is
  // the selected one.
  if (item.switch) return highlight

  return [
    highlight,
    'data-[state=checked]:bg-surface-gray-3',
    'data-[highlighted]:data-[state=checked]:bg-surface-gray-4',
  ].join(' ')
}
