---
'frappe-ui': patch
---

useDoc, useList and useDoctype: a document name with `#`, `?` or other special
characters is now encoded in the request URL, so it reaches the right document.
