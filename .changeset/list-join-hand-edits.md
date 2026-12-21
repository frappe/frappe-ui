---
'frappe-ui': patch
---

Editor: two lists of the same kind now merge only when an edit brings them together; pasted, loaded and undone content keeps its separate lists, so call `joinAdjacentLists()` if your app relied on the editor repairing split lists on open.
