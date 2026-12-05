/** `inline-start` / `inline-end` follow the page direction: `inline-end` is the right in LTR and the left in RTL. */
export type TooltipSide =
  | 'top'
  | 'right'
  | 'bottom'
  | 'left'
  | 'inline-start'
  | 'inline-end'

export interface TooltipProps {
  /**
   * Text content shown inside the tooltip.
   * Ignored if a default slot is provided.
   */
  text?: string

  /**
   * Delay in milliseconds before showing the tooltip on hover. Default: `500`.
   */
  hoverDelay?: number

  /**
   * Side of the trigger the tooltip is placed on. `inline-start` and
   * `inline-end` follow the reading direction.
   */
  side?: TooltipSide

  /**
   * Distance in px between the trigger and the tooltip.
   */
  offset?: number

  /**
   * Render `#content` without the bubble shell. The arrow still renders.
   * Use it for content that brings its own surface, like an image preview.
   */
  bare?: boolean

  /**
   * Disables the tooltip entirely. The trigger still renders.
   */
  disabled?: boolean
}
