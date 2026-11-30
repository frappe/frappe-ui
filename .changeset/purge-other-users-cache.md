---
'frappe-ui': patch
---

Data fetching: when a different user signs in, frappe-ui deletes the previous users' cached docs, lists and calls from IndexedDB on the first cached access. A shared browser no longer keeps other accounts' data. The guest cache stays.
