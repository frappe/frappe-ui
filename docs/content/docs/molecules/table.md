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

<ComponentPreview name="List-TableLeads" />

### Tickets

Status dots, and a first-response badge that is amber while it runs, gray once
met and red when missed.

<ComponentPreview name="List-TableTickets" />

### Groups

Deals grouped by stage with collapsible `ListGroup`s. Each group's label row
toggles its rows and shows how many it holds.

<ComponentPreview name="List-TableGroups" />

### Settings table

Rows that hold a role `Select`, a `Switch` and a ⋯ menu stay static: the
controls are the only targets, so the rows have no hover.

<ComponentPreview name="List-TableSettings" />
