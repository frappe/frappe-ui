# Kanban

A board with one column per stage, for moving records from stage to stage. Each
column header shows how many records sit in that stage, so you see at a glance
where work piles up.

<ComponentPreview name="Kanban-Example" />

Here `v-model:items` writes the new array back when a card is dropped, so the
board and the data stay in step with no handler. The `#card` slot lays out each
deal, and the `#column-footer` slot adds a button to each stage.

## Examples

### Save the move yourself

Without `v-model`, pass `:items` and handle `@move`. It tells you which item
moved, from which column, to which column and at what position. Save it, then
update `items`. This is the place to call the server and to refuse a move.

<ComponentPreview name="Kanban-MoveEvent" />

Without a `#card` slot, a card shows the item's `title` on up to two lines and
its `subtitle` on one.

### Loading, first use and read only

`loading` shows three skeleton cards in each column and hides the counts. With
no items, each column shows its `#empty` slot, by default a quiet "No items".
`disabled` turns off moving cards; they can still be clicked. With 240 cards in
one column, only that column scrolls.

<ComponentPreview name="Kanban-States" />

## Behavior

### Items and columns

`columns` lists the stages in order. Each has a `value`, a `label`, and either a
`color` for the dot or an `icon`. `items` is a flat array of plain objects. The
board puts each item in the column whose `value` equals the item's `group-by`
field, compared with `===`. An item whose value matches no column is not shown.
`item-key` names the field that holds each item's unique id, `name` by default.

The board never writes to the objects you pass. With `v-model:items`, a drop
emits a new array in which the moved item is a copy with its `group-by` field
set to the new column. Items in other columns keep their places.

With `:items` alone, the board shows the move until `items` changes. Pass a new
array to put a card back.

### Moving cards

A mouse lifts a card after it moves 4px. A touch lifts it after a 250ms hold, so
a swipe still scrolls the board. While a card is lifted, a tilted copy follows
the pointer and a dashed slot shows where it will land. Near the edges, the
board and the column under the pointer scroll. Escape puts the card back. A
press on a button or link inside a card does not start a drag.

`@move` fires once, on a drop somewhere new. `index` is the card's position in
the column it landed in, counted after the move. A drop in the same place emits
nothing.

### Keyboard

Every card is in the tab order.

| Key                            | Does                                                       |
| ------------------------------ | ---------------------------------------------------------- |
| Arrow keys                     | Move focus to the card above, below, or in the next column |
| `Enter`                        | Fires `@activate` with the item                            |
| `Space`                        | Picks up the card                                          |
| Arrow keys, while held         | Move the card within its column or to the next column      |
| `Space` or `Enter`, while held | Drops the card and fires `@move`                           |
| `Escape` or `Tab`, while held  | Puts the card back                                         |

Left and right follow the reading direction, so they swap on a right-to-left
page. A screen reader hears how to pick up a card, where a held card is ("Doing,
position 2 of 5"), and where it was dropped.

### Clicking a card

A click on a card fires `@activate` with the item, unless the click ends a drag
or lands on a button or link inside the card. `disabled` does not stop it.

### Layout

The board fills its parent's height, so give the parent one. Columns share the
width equally, between 13rem and 20rem each, so five columns fit a 1440px screen
next to a 240px sidebar. More columns scroll sideways. Each column scrolls on
its own, and its header stays put. On a phone, each column takes 85% of the
width and the board snaps from column to column.

### Styling

The board sets `data-slot` on its parts: `kanban`, `kanban-column`,
`kanban-column-header`, `kanban-column-count`, `kanban-card`, `kanban-empty`,
`kanban-column-footer` and `kanban-drag-preview`. A held card has
`data-dragging`, and `data-state="keyboard"` when it is held from the keyboard.
The board has `data-disabled` when `disabled` is set.
