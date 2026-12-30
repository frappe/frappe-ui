---
'frappe-ui': patch
---

Editor: an emptied editor now carries `''` in `v-model` instead of `<p></p>`, so a form can tell an empty field from an edited one.
