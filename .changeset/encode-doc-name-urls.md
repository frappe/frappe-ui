---
'frappe-ui': patch
---

Data fetching: encode document names in `/api/v2/document` URLs for `useDoc`, `useList`, and `useDoctype` so names containing `#`, `?`, or `%` reach the right document.
