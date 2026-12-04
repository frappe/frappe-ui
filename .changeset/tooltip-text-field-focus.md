---
'frappe-ui': patch
---

Tooltip and HoverCard: typing over a selected number in a `TextInput` inside the
trigger now replaces it instead of appending to it. While a field that can't
report its selection, such as `type="number"`, has focus, the popup waits to
mount until the field loses focus, and opens on the next focus.
