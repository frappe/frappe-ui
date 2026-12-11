---
'frappe-ui': minor
---

BottomSheet, Dialog: the phone's Back now closes the top open sheet, or a dialog
below the `sm` breakpoint, instead of leaving the page; the new
`useDismissOnBack` composable gives the same Back to an app's own overlays. An
app that already closes its sheets or dialogs on Back must drop that code, or
Back has to be pressed twice.
