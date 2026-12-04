---
'frappe-ui': patch
---

Tooltip and HoverCard: while a text field inside the trigger has focus, the
popup no longer mounts, so the field is not replaced mid-edit. Typing over a
selected number in a `TextInput` now replaces it instead of appending to it.
