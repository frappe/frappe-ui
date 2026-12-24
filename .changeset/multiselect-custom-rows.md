---
'frappe-ui': minor
---

`MultiSelect` now accepts `type: 'custom'` rows, the same as `Combobox`. A custom row runs `onClick({ query })` when it is clicked or picked with Enter, and `condition({ query })` decides when it shows. Use one to create a value that is not in `options`. A custom row never enters the model, has no checkbox, and Select All skips it.
