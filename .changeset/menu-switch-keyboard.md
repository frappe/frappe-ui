---
'frappe-ui': patch
---

Dropdown and ContextMenu: switch items are now `menuitemcheckbox` rows that the arrow keys reach and that toggle with Enter, Space or a click anywhere on the row; tests that look for `role="switch"` in a menu must look for `menuitemcheckbox`.
