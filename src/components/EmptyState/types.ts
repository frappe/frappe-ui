import type { Component } from 'vue'

export interface EmptyStateProps {
  /** Short statement of what is missing, such as "No backups yet" */
  title: string

  /** Supporting text under the title: why it is empty or what to do next */
  description?: string

  /** `lucide-*` string or a component, shown in a circle above the title. The `#icon` slot replaces it */
  icon?: string | Component

  /** `outline` draws a dashed box. `ghost` has no border, for use inside a card or list that already has a frame */
  variant?: 'outline' | 'ghost'
}

export interface EmptyStateSlots {
  /** Content of the circle above the title (an illustration or an Avatar); replaces `icon` */
  icon?: () => any

  /** Buttons under the description, centered and wrapping */
  actions?: () => any
}
