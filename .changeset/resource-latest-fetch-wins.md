---
'frappe-ui': patch
---

createResource: when calls overlap, only the newest one sets `data`, `error`, `loading` and the cache, so a slow earlier response no longer replaces a newer result. Every call still runs `onSuccess`/`onError` and resolves or rejects with its own response, as before.
