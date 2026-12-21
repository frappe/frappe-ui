---
'frappe-ui': patch
---

Tooltip and HoverCard: tabbing into a `TextInput` inside the trigger opens the
popup and keeps the browser's select-all, so typing replaces the value instead
of appending to it, also for `type="number"`, email and date fields.
