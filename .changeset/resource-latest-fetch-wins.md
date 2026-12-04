---
'frappe-ui': patch
---

createResource: when fetches overlap, the newest one sets `data`, `error` and `loading`, so a slow earlier response no longer replaces a newer result.
