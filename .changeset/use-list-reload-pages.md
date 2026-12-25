---
'frappe-ui': patch
---

useList: after `next()`, a reload, a save, a delete or a new filter fetches all loaded pages again; before, it added the last page to `data` a second time.
