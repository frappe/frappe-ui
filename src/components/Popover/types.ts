import type { PortalTarget } from '../../composables/usePortalTarget'
/** `inline-start` / `inline-end` follow the page direction: `inline-end` is the right in LTR and the left in RTL. */
export type PopoverSide =
  | 'top'
  | 'right'
  | 'bottom'
  | 'left'
  | 'inline-start'
  | 'inline-end'
export type PopoverAlign = 'start' | 'center' | 'end'

export interface PopoverProps {
  /** Controls visibility (v-model:open). */
  open?: boolean

  /**
   * Side of the trigger to render the content on. `inline-start` and
   * `inline-end` follow the reading direction.
   */
  side?: PopoverSide

  /** Alignment of the content along the chosen side. */
  align?: PopoverAlign

  /** Distance in px between the trigger and the content. */
  offset?: number

  /** Where to portal the content. Unset, an embedding host's target is used, else `body`. */
  portalTo?: PortalTarget

  /** Padding in px kept from the viewport edge during collision handling. */
  collisionPadding?: number

  /** Whether the popover closes on outside interaction (click/focus). */
  dismissible?: boolean

  /**
   * Whether the content takes focus when it opens. Set to `false` when typing
   * in the trigger drives the panel, so the caret stays in the input.
   * Default: `true`.
   */
  autoFocus?: boolean

  /**
   * What opens the popover. `click` toggles it from the trigger element.
   * `manual` does nothing on click; only `v-model:open` opens and closes it.
   * In `manual` mode the trigger gets no `aria-expanded` or `aria-controls`.
   * Default: `click`.
   */
  trigger?: 'click' | 'manual'

  /**
   * Element to position the content against, instead of the trigger. Use it
   * when the trigger is a labelled field, so the panel sits under the input row
   * rather than under the description.
   */
  reference?: Element

  /** Whether the content's min-width matches the trigger width. */
  matchTriggerWidth?: boolean

  /**
   * Render `#default` without the panel shell (no background, border, shadow,
   * or rounding). The content brings its own surface. Mirrors Dialog's `bare`.
   */
  bare?: boolean

  /**
   * Render a small arrow pointing at the trigger. Styled to match the panel
   * surface.
   */
  arrow?: boolean
}

export interface PopoverEmits {
  /** Fired when the open state changes. */
  (event: 'update:open', value: boolean): void
  /** Fired when the popover opens. */
  (event: 'open'): void
  /** Fired when the popover closes. */
  (event: 'close'): void
}

/** Slot props passed to the `#trigger` and `#default` slots. */
export interface PopoverSlotProps {
  /** Whether the popover is currently open. */
  open: boolean
  /** Closes the popover. No-op when it is already closed. */
  close: () => void
  /** Sets the popover open state. */
  setOpen: (value: boolean) => void
}

/** What a `<Popover>` template ref exposes. */
export interface PopoverExposed {
  /** Opens the popover. No-op when it is already open. */
  open: () => void
  /** Closes the popover. No-op when it is already closed. */
  close: () => void
  /** The content element. `null` while the popover is closed. */
  contentEl: HTMLElement | null
}
