---
'frappe-ui': patch
---

MobileNavItem, SidebarItem, SidebarRailItem: count an item as the current page only when its route and params match, so a tab or sidebar item for another list or space opens it.
