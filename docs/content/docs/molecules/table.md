# Table

A table is a List with columns and a header. There is no separate table
component: everything here is imported from `frappe-ui/list`, and the
[List](./list) page documents every part and prop used below.

Pass `columns` with fixed track sizes, add a `ListHeader`, and the list takes
table roles: `table`, `row`, `columnheader` and `cell`.

## Examples

### Leads

Sortable columns, a checkbox column and a `ListSelectionBar` with bulk actions.
Select a few rows to see the bar float at the bottom of the scroll area. Escape
or the ✕ clears the selection. Delete them all to see the `#empty` message.
On a phone the table scrolls sideways; hold a row to start selecting.

<ComponentPreview name="List-TableLeads" />

### Tickets

`columns` takes a template per breakpoint. Below `lg` the Status column is
dropped, with its header cell.

<ComponentPreview name="List-TableTickets" />

### Groups

Deals grouped by stage with collapsible `ListGroup`s. Each group's label row
toggles its rows and shows how many it holds. On a phone the table scrolls
sideways.

<ComponentPreview name="List-TableGroups" />

### Settings table

Rows that hold a role `Select`, a `Switch` and a ⋯ menu stay static: the
controls are the only targets, so the rows have no hover.

<ComponentPreview name="List-TableSettings" />
