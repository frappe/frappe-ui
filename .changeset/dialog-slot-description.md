---
'frappe-ui': patch
---

Dialog: a `Dialog.Description` rendered in the default slot is linked through
`aria-describedby` again, instead of being dropped since the dangling-reference
fix.
