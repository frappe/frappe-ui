---
'frappe-ui': patch
---

Vite plugin: `yarn dev` lists the sites the app is installed on; it called `bench list-app-sites`, which does not exist, and now skips a site that cannot be opened.
