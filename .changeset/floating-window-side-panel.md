---
'frappe-ui': patch
---

FloatingWindow: a floating window now stays inside the page when a side panel
docked beside it narrows the page, instead of sitting underneath the panel. It
keeps a gap from the panel and from the screen edges, and a window floated by
the host through `v-model:mode` is pulled back on screen like one popped out
from its own button.
