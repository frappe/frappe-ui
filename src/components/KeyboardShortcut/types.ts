export interface KeyboardShortcutProps {
  /** Key style. `ghost` draws plain glyphs; `subtle` and `outline` draw each key as a chip. Defaults to `ghost`. */
  variant?: 'subtle' | 'outline' | 'ghost'
  /** Chip size for `subtle` and `outline`, on `Badge`'s scale: 16, 20 and 24px. Defaults to `md`. */
  size?: 'sm' | 'md' | 'lg'
  /** @deprecated Use `variant="subtle"`. */
  bg?: boolean
  /** Shortcut combo string, e.g. `"Mod+Shift+K"`. `Mod` resolves to Cmd on macOS, Ctrl elsewhere. */
  combo?: string
  /** Draw `+` between keys. `'auto'` draws it only between two text keys: "Ctrl+K", but "⌘K" and "⇧F2". `ghost` only. */
  showPlus?: boolean | 'auto'
  /** Alternative equivalent combos, rendered after a `/` separator (display only). */
  altCombos?: string[]
  /** Render icons for the arrow, Enter, Backspace and Delete keys. */
  useIcons?: boolean
}
