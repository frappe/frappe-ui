---
'frappe-ui': minor
---

Requests: a request that fails because the session expired, or because the user logged out in another tab, now opens the login page and comes back to the current page after sign-in; set `setConfig('sessionExpiredHandler', fn)` to do something else.
