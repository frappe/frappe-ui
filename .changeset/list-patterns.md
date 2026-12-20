---
'frappe-ui': minor
---

List: new parts and props for common list and table patterns.

- `ListSelectionBar` floats at the bottom of the scroll area while rows are
  selected, with the count, an optional "Select all" (`total`, `select-all`),
  your bulk actions in `#actions`, and a clear button. Escape clears too.
- Rows that can show a fill (clickable, selectable, active or `hoverable`) now
  sit 2px apart by default, so two rounded fills never touch. Static rows are
  unchanged. `gap="sm"` on `List` leaves 4px between every row, and
  `gap="none"` keeps rows edge to edge. The divider sits centred in the space.
  Virtual rows step by `rowHeight` plus the gap.
- `ListRows` has an `#empty` slot for when there are no items.
- `<ListCell reveal="hover">` shows a cell's actions only on hover, keyboard
  focus or while its menu is open, and always on touch screens.
- `hoverable` on `ListRow` gives a static row the hover fill of a clickable one,
  for rows that stretch a button over themselves.
- `ListGroup collapsible` with `v-model:open` folds a group's rows, with a
  chevron and the group's row count.
- Below `sm`, selected rows take a gray fill and the dividers around them hide.
  From `sm` up nothing changes.

Plus a new Table page in the docs.
