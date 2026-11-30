---
'frappe-ui': patch
---

SidebarRailItem: the count badge is drawn inside its item, so it moves and clips with the item while a scroll area moves. If rail items sit in a scrolling container, make the container span the rail's full width and give it 8px of padding above the first item, so the pill is not clipped.
