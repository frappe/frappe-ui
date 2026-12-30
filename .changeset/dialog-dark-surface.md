---
'frappe-ui': patch
---

Dialog: the panel now uses `surface-base`, which is darker in dark mode, so an
Alert or a disabled field inside it stays visible. If your app paints
`surface-elevation-1` inside a dialog to match the panel, such as on a sticky
header, change it to `surface-base`.
