---
'frappe-ui': patch
---

`useCall`, `useDoc` and `useList` now send the headers from `setConfig('requestHeaders')`, as `call` and `frappeRequest` already did. This lets an app that signs in with a token send its `Authorization` header from the composables too. A function there is called again for every request, so it picks up a renewed token.
