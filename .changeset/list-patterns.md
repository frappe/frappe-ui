---
'frappe-ui': minor
---

List: new parts and props for common list and table patterns.

- Clickable, selectable and active rows now sit 2px apart, also where an app
  already adds its own spacing. `gap="none"` on `List` restores the old layout.
- The open and pressed row fill has rounded corners on phones too.
- Selected rows take a light gray fill on touch screens.
- `ListSelectionBar` floats the selected count and bulk actions over the rows.
- `ListRows` `#empty` slot, `ListGroup` `collapsible`, `ListRow` `hoverable`
  and `<ListCell reveal="hover">` for actions that show on hover.
- `selectable="long-press"`: on touch screens the checkboxes appear once a row
  is held.
- The header select-all covers every `ListRows` in a grouped list, folded
  groups included. It used to cover only the last one.
