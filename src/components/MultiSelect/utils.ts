import {
  matchesByLabelOrValue,
  readGroupOptions,
  resolveItemSlots,
} from '../shared/selection/utils'
import type {
  MultiSelectCustomOption,
  MultiSelectGroupedOption,
  MultiSelectItemSlotProps,
  MultiSelectItemSlots,
  MultiSelectOption,
  MultiSelectOptions,
} from './types'

export {
  buildCustomOptionContext,
  customOptionIsVisible,
  inputFontSizeClasses,
  itemClasses,
  itemRootSizeClasses,
  matchesCustomOption,
  toItemListSize,
  triggerSizeClasses,
  triggerVariantClasses,
} from '../shared/selection/utils'

export { triggerBaseClassesFocusVisible as triggerBaseClasses } from '../shared/selection/utils'

/** Sentinel used to disambiguate options whose value is an empty string. */
export const EMPTY_VALUE_PREFIX = '__frappe_ui_multiselect_empty__:'

/** Sentinel that keeps a custom row's listbox value apart from option values. */
export const CUSTOM_VALUE_PREFIX = '__frappe_ui_multiselect_custom__:'

export type ResolvedItemSlots = MultiSelectItemSlots<MultiSelectItemSlotProps>

export type NormalizedOption = MultiSelectOption & {
  type: 'option'
  resolvedSlots: ResolvedItemSlots
}

export type NormalizedCustomOption = MultiSelectCustomOption & {
  type: 'custom'
  resolvedSlots: ResolvedItemSlots
}

export type NormalizedItem = NormalizedOption | NormalizedCustomOption

export type NormalizedGroup = Omit<MultiSelectGroupedOption, 'options'> & {
  options: NormalizedItem[]
}

export function isGroupedOption(
  option:
    | MultiSelectOption
    | MultiSelectCustomOption
    | MultiSelectGroupedOption,
): option is MultiSelectGroupedOption {
  return typeof option === 'object' && option !== null && 'group' in option
}

export function isCustomOption(
  item: NormalizedItem,
): item is NormalizedCustomOption {
  return item.type === 'custom'
}

export function isSelectableOption(
  item: NormalizedItem,
): item is NormalizedOption {
  return item.type === 'option'
}

export function toCustomValue(item: NormalizedCustomOption) {
  return `${CUSTOM_VALUE_PREFIX}${item.key}`
}

export function isCustomValue(value: unknown) {
  return typeof value === 'string' && value.startsWith(CUSTOM_VALUE_PREFIX)
}

export function normalizeOption(
  option: MultiSelectOption | MultiSelectCustomOption | null | undefined,
): NormalizedItem | null {
  if (!option) return null

  const resolvedSlots = resolveItemSlots<ResolvedItemSlots>(
    option.slots,
    'MultiSelect',
  )

  if (option.type === 'custom') {
    return { ...option, type: 'custom', resolvedSlots }
  }

  if (option.value === undefined || option.value === null) return null

  return { ...option, type: 'option', resolvedSlots }
}

export function normalizeMultiSelectOptions(
  options: MultiSelectOptions,
): NormalizedGroup[] {
  const groups: NormalizedGroup[] = []
  let pendingUngrouped: NormalizedItem[] = []

  const flushUngrouped = () => {
    if (!pendingUngrouped.length) return

    groups.push({
      key: `__ungrouped__${groups.length}`,
      group: '',
      hideLabel: true,
      options: pendingUngrouped,
    })

    pendingUngrouped = []
  }

  options.forEach((option, index) => {
    if (!option) return

    if (isGroupedOption(option)) {
      flushUngrouped()

      const normalizedOptions = readGroupOptions(option, 'MultiSelect')
        .map(normalizeOption)
        .filter((item): item is NormalizedItem => Boolean(item))

      if (!normalizedOptions.length) return

      groups.push({
        key: option.key ?? `group-${index}`,
        group: option.group,
        hideLabel: option.hideLabel,
        options: normalizedOptions,
      })

      return
    }

    const normalized = normalizeOption(option)
    if (normalized) pendingUngrouped.push(normalized)
  })

  flushUngrouped()
  return groups
}

export function matchesOption(item: NormalizedOption, currentQuery: string) {
  return matchesByLabelOrValue(item, currentQuery)
}
