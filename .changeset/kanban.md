---
'frappe-ui': minor
---

Kanban: a new board with one column per stage, imported from `frappe-ui/kanban`
and built from parts: `Kanban`, `KanbanColumn`, `KanbanCards` and `KanbanCard`.
Cards move between and within columns by pointer, touch or keyboard; each column
shows its count, and `@move` (or `v-model:items`) reports where a card landed.
`variant` draws the columns `ghost` (the default, washed on hover and while a
card is over them) or `subtle` (gray).
