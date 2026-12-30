---
'frappe-ui': minor
---

KeyboardShortcut: the new `variant` prop (`subtle`, `outline` or `ghost`, the
default) sets the key style, and `size` (`sm`, `md` or `lg`) sets the key size:
16, 20 and 24px chips (Badge's scale) with 11, 12 and 13px text, or 12, 13 and
14px text for `ghost`, whose default `md` is unchanged. Chip keys now render in the sans font,
`ink-gray-5` and 4px corners, so existing `bg` chips look quieter; they keep
their 24px size.
