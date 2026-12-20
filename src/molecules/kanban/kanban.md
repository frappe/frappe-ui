# Kanban

A board with one column per stage, for moving records from stage to stage, built
from parts and imported from `frappe-ui/kanban`. Each column header shows how
many records sit in that stage, so you see at a glance where work piles up.

<ComponentPreview name="Kanban-Example" />

Here `v-model:items` writes the new array back when a card is dropped, so the
board and the data stay in step with no handler. Each `KanbanCard` lays out a
deal, and each column's `#header-actions` slot puts a menu and an add button in
its header. Five stages don't fit the frame, so the board shows two at a time
and the rest scroll in from the side.

## Anatomy

`Kanban` holds the items, the drag and the keyboard moves. It has one
`KanbanColumn` per stage, in the order they appear. `KanbanCards` renders the
column's items, one slot per item, and each `KanbanCard` draws the card box that
can be clicked and moved. The board draws the columns, the counts, the card
boxes and the slot a lifted card leaves. You write everything inside the cards.

```vue
<script setup>
import { Kanban, KanbanColumn, KanbanCards, KanbanCard } from 'frappe-ui/kanban'
</script>

<Kanban
  v-model:items="items"
  group-by="status"
  item-key="name"
  @move="onMove"
  @activate="open"
>
  <KanbanColumn
    v-for="c in columns"
    :key="c.value"
    :value="c.value"
    :label="c.label"
    color="blue"
  >
    <KanbanCards v-slot="{ item, index }">
      <KanbanCard :item="item"> …anything… </KanbanCard>
    </KanbanCards>
    <template #footer>
      <Button variant="ghost" icon-left="lucide-plus" label="Add" />
    </template>
  </KanbanColumn>
</Kanban>
```

A `KanbanColumn` with nothing inside renders `KanbanCards`, and `KanbanCards`
with no slot renders a `KanbanCard` for each item.

## Examples

### Variants

`variant` sets how columns are drawn. `ghost`, the default, gives columns no
background: the column under the pointer, or under a held card, washes in from
gray at its head. `subtle` fills every column in gray and does not wash. Cards,
counts and the drop slot are the same in both.

<ComponentPreview name="Kanban-Variants" />

### Save the move yourself

Without `v-model`, pass `:items` and handle `@move`. It tells you which item
moved, from which column, to which column and at what position. Save it, then
update `items`. This is the place to call the server and to refuse a move.

<ComponentPreview name="Kanban-MoveEvent" />

Here each column is a bare `KanbanColumn`. A `KanbanCard` with nothing inside
shows the item's `title` on up to two lines and its `subtitle` on one.

### Loading, first use and read only

`loading` shows three skeleton cards in each column and hides the counts. With
no items, the columns stay and stay blank, so the stages still explain the board
and each column's add button is where the first card gets added. Give
`KanbanCards` an `#empty` slot to put something in an empty column. `disabled`
turns off moving cards; they can still be clicked. With 240 cards in one column,
only that column scrolls.

<ComponentPreview name="Kanban-States" />

### Card layouts

The board stays the same; what you put in `KanbanCard` decides what a record
looks like.

A sales pipeline, like CRM.

<ComponentPreview name="Kanban-Crm" />

A hiring pipeline, like Frappe HR.

<ComponentPreview name="Kanban-Hiring" />

## Behavior

### Items and columns

Each `KanbanColumn` is a stage. It has a `value`, a `label`, and either a
`color` for the dot or an `icon`. The columns run in the order they appear, and
the arrow keys follow that order. `items` is a flat array of plain objects. The
board puts each item in the column whose `value` equals the item's `group-by`
field, compared with `===`. An item whose value matches no column is not shown.
`item-key` names the field that holds each item's unique id, `name` by default.

A column's `#header-actions` slot puts controls at the end of the default
header, such as a menu or an add button. `#header` replaces the whole header:
the dot, the label, the count and the actions. Both get the column's props and
its items. `#footer` sits below the cards and stays put while they scroll.

The board never writes to the objects you pass. With `v-model:items`, a drop
emits a new array in which the moved item is a copy with its `group-by` field
set to the new column. Items in other columns keep their places.

With `:items` alone, the board shows the move until `items` changes. Pass a new
array to put a card back.

### Moving cards

A mouse lifts a card after it moves 4px. A touch lifts it after a 250ms hold, so
a swipe still scrolls the board. While a card is lifted, a tilted copy follows
the pointer and a gray slot shows where it will land, with the cards around it
sliding aside. On release the copy glides into the slot. Near the edges, the
board and the column under the pointer scroll. Escape glides the card back. A
press on a button or link inside a card does not start a drag, and no text gets
selected while one is lifted.

A card that arrives by a data change, such as a "Move to" menu or an item added
to `items`, fades in. A card put down by a drag does not, as its glide already
brought it. With reduced motion, all of this is instant.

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

### What a card renders

Put a `KanbanCard` for each item in the `KanbanCards` slot, and the content
inside it. Without content, a card shows the item's `title` and `subtitle`. The
slot decides the layout: the examples here give each card a head row, a rule
across the card, then the details, and cancel the card's padding with `-m-3` so
the rule reaches both edges. The card keeps its shadow, padding, hover, focus
ring and the pointer and keyboard handlers. While a card is lifted, the copy
under the pointer is drawn by the same slot, so it matches the card it came
from.

### Clicking a card

A click on a card fires `@activate` with the item, unless the click ends a drag
or lands on a button or link inside the card. `disabled` does not stop it.

### Layout

The board fills its parent's height, so give the parent one. Columns share the
width equally, between 17.5rem (280px) and 20rem each, so four columns fit a
1440px screen next to a 240px sidebar. More columns scroll sideways instead of
squeezing the cards. To fit more, put a class on each column, such as
`<KanbanColumn class="min-w-52">`: it always beats the default. Each column
scrolls on its own, and its header stays put. Scrolled down, a column's top edge
fades over 24px instead of cutting the cards flat. On a phone, each column takes
85% of the width and the board snaps from column to column.

### Styling

Cards sit on a soft shadow with no outline, and the shadow steps up on hover. In
dark mode they take the second elevation, so they stay apart from a washed or
gray column.

The board sets `data-slot` on its parts: `kanban`, `kanban-column`,
`kanban-column-header`, `kanban-column-count`, `kanban-column-actions`,
`kanban-cards`, `kanban-card`, `kanban-empty`, `kanban-column-footer` and
`kanban-drag-preview`. A held card has `data-dragging`, and
`data-state="keyboard"` when it is held from the keyboard. The board has
`data-disabled` when `disabled` is set. Each column has `data-variant`, and
`data-over` while a held card is over it.
