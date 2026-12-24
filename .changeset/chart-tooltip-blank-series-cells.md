---
'frappe-ui': patch
---

Charts: the tooltip leaves out a series whose cell is blank, as the plot does. A
null or empty cell no longer shows as 0, and the series formatter is no longer
called with `NaN`.
