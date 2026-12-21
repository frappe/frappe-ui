---
'frappe-ui': minor
---

Calendar (experimental): two new config options for the Day and Week views. `labelsOutsideBox` draws the box round the hours alone, with its top edge pinned while they scroll, and puts the hour labels and the all-day row outside it. `hideEmptyAllDay` leaves out the all-day row when nothing in view is all-day. The gutter width can be set with the `--calendar-gutter` CSS variable, and the hour labels, weekday names and the all-day label are a step darker.
