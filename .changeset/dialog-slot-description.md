---
'frappe-ui': patch
---

Dialog: a `Dialog.Description` placed in the default slot is announced to screen
readers again (`aria-describedby` was being dropped).
