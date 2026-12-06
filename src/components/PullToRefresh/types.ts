export type PullToRefreshState = 'idle' | 'pulling' | 'ready' | 'refreshing'

export interface PullToRefreshProps {
  /**
   * Reloads the content (`@refresh`). Runs when a pull is released past the
   * line. When it returns a promise, the spinner stays until it settles.
   * Without it, the content does not pull.
   */
  onRefresh?: () => unknown

  /** Turns the pull off. A refresh already running still finishes. */
  disabled?: boolean

  /** Hint shown while the pull is short of the line. */
  pullText?: string

  /** Hint shown once letting go would refresh. */
  releaseText?: string

  /** Shown next to the spinner and announced to screen readers. */
  refreshingText?: string
}

export interface PullToRefreshSlots {
  /** The content that scrolls and is pulled down. */
  default?: () => any
}
