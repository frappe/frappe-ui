import type { ButtonProps } from '../Button'
import type {
  MenuDynamicSlots,
  MenuFixedSlots,
  MenuOptions,
  MenuSlotProps,
} from '../Menu/types'

export type {
  MenuTheme as DropdownTheme,
  MenuSlotFn as DropdownSlotFn,
  MenuItemSlots as DropdownItemSlots,
  MenuBaseOption as DropdownBaseOption,
  MenuActionOption as DropdownActionOption,
  MenuSwitchOption as DropdownSwitchOption,
  MenuSubmenuOption as DropdownSubmenuOption,
  MenuGroupOption as DropdownGroupOption,
  MenuOption as DropdownOption,
  MenuItem as DropdownItem,
  MenuOptions as DropdownOptions,
  MenuSlotProps as DropdownSlotProps,
  MenuItemSlotProps as DropdownItemSlotProps,
  MenuGroupSlotProps as DropdownGroupSlotProps,
} from '../Menu/types'
import type { PortalTarget } from '../../composables/usePortalTarget'

/** `inline-start` / `inline-end` follow the page direction: `inline-end` is the right in LTR and the left in RTL. */
export type DropdownSide =
  | 'top'
  | 'right'
  | 'bottom'
  | 'left'
  | 'inline-start'
  | 'inline-end'
export type DropdownAlign = 'start' | 'center' | 'end'

export interface DropdownProps {
  /** Button configuration (label, icon, size, variant, etc.) */
  button?: ButtonProps

  /** Array of dropdown options or grouped options. */
  options?: MenuOptions

  /** Controls the visibility of the dropdown. */
  open?: boolean

  /** Alignment of the dropdown content along the trigger edge. */
  align?: DropdownAlign

  /**
   * Side of the trigger the dropdown appears on. `inline-start` and
   * `inline-end` follow the page direction.
   */
  side?: DropdownSide

  /** Offset in pixels between trigger and dropdown. */
  offset?: number

  /** Whether the dropdown width should match the trigger element. */
  matchTriggerWidth?: boolean

  /** Teleport target for dropdown portal content. Unset, an embedding host's target is used, else `body`. */
  portalTo?: PortalTarget
}

export interface DropdownTriggerSlotProps extends MenuSlotProps {
  /** Fallthrough attributes passed to the trigger slot at runtime. */
  [key: string]: any

  /** Whether the dropdown menu is currently open. */
  open: boolean

  /** Whether the trigger should render as disabled. */
  disabled: boolean
  /** Sets the dropdown open state. */
  setOpen: (value: boolean) => void
  /** Closes the dropdown. */
  close: () => void
}

export type DropdownSlots = MenuFixedSlots &
  MenuDynamicSlots & {
    /** Alternate trigger renderer. */
    default?: (props: DropdownTriggerSlotProps) => any
    /** Explicit trigger slot renderer. */
    trigger?: (props: DropdownTriggerSlotProps) => any
  }

export interface DropdownEmits {
  /** Fired when the dropdown open state changes. */
  'update:open': [value: boolean]
}
