---
'frappe-ui': patch
---

useDoc: `setValue.submit(values)` is optimistic again, as `createDocumentResource` was. When the document is loaded, `doc` and matching `useList` rows show the values at once, and a failed submit reverts them. The optimistic value is also written to the IndexedDB cache until the response lands.
