---
'frappe-ui': patch
---

Dialog: a dialog without a title gets a hidden one for screen readers, and drops `aria-describedby` when it shows no `message`, so neither points at a missing element.
