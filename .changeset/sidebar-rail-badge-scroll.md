---
'frappe-ui': patch
---

SidebarRailItem: the count badge is drawn inside its item, so it moves and clips with the item while a scroll area moves. The pill stays within the item's width, so a scrolling container that shows the whole item shows the whole pill. Give the container 8px of padding above the first item.
