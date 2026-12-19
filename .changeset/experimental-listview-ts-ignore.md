---
'frappe-ui': patch
---

ListView (experimental): replace `@ts-expect-error` with `@ts-ignore` so consumer apps using `vue-tsc` do not fail with `TS2578`.
