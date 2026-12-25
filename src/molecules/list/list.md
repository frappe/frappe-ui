# List

A list or table built from parts, imported from `frappe-ui/list`. It is not
the config-driven `ListView` in `frappe-ui/experimental`, which is a separate
component.

<ComponentPreview name="List-Email" />

## Anatomy

`List` holds the column template, the selection and the active row.
`ListHeader` is an optional header row. `ListRows` renders one row per item,
and each `ListRow` holds one `ListCell` per column. `ListGroup` puts a label
above a set of rows. The list draws the columns, dividers, hover surfaces,
checkboxes and sort buttons. You write everything inside the cells: text,
avatars, badges and unread emphasis. `ListSelectionBar` floats bulk actions over
the rows while any are selected.

A table is a List with columns and a header. The [Table](./table) page shows
table patterns: sorting, bulk selection, badges, groups and controls in cells.

```vue
<List v-model:selection="selection" :columns="['minmax(0,1fr)', '8rem']" selectable>
  <ListHeader>
    <ListHeaderCellSort :direction="direction" @click="toggleSort">
      Name
    </ListHeaderCellSort>
    <ListHeaderCell>Role</ListHeaderCell>
  </ListHeader>

  <ListGroup label="Admins">
    <ListRows :items="admins" v-slot="{ item, value }">
      <ListRow :value="value">
        <ListCell>{{ item.name }}</ListCell>
        <ListCell>{{ item.role }}</ListCell>
      </ListRow>
    </ListRows>
  </ListGroup>
</List>
```

## Examples

For a table with sorting, a checkbox column and bulk actions, see the
[Leads](./table#leads) example on the Table page.

### Sites with thumbnails

A large thumbnail leads each row. Each row opens its site and also holds a ⋯
menu. A row cannot be a link or button and also hold buttons, so the rows stay
static, a stretched button covers each one, and `hoverable` gives them the hover
fill. See [Clickable rows with buttons](#clickable-rows-with-buttons).

<ComponentPreview name="List-Sites" />

### Tasks

A checkbox marks a task done and strikes it through. The ⋯ menu shows on hover
with `reveal="hover"`.

<ComponentPreview name="List-Tasks" />

### Notifications

The avatar moves to the top of the row when a comment or a course card sits
under the message. Rows with only a message stay on one line.

<ComponentPreview name="List-Notifications" />

### Events

Each row holds its own RSVP buttons, so the rows are static. `hoverable` gives
them the hover fill.

<ComponentPreview name="List-Events" />

### Inbox with a reading pane

`v-model:active` marks the open thread. The open row keeps a light surface
while the reading pane shows the thread.

<ComponentPreview name="List-Inbox" />

### Open row and selection

Click a row to open it. `v-model:active` tracks the open row, which keeps its
fill. Press Select to show the checkboxes and pick several rows instead.

<ComponentPreview name="List-OpenRow" />

### Table on a phone

Give the list a `min-w-*` inside an `overflow-x-auto` box, and a wide table keeps
every column and scrolls sideways on a phone. To drop columns instead, see
[Responsive columns](#responsive-columns).

<ComponentPreview name="List-Responsive" />

### A thousand tasks

`virtual` on `ListRows` mounts only the rows near the visible part of the
scroll area.
Each row is a fixed `rowHeight`, with the title and description on the left and
the due date on the right.

<ComponentPreview name="List-Virtual" csr="true" />

## Behavior

### Feed and column layouts

Every list is a grid, and the header and every row read one column template.
Without `columns`, the list uses the feed template `auto`, `minmax(0,1fr)`,
`auto`: leading media, the content, and a right-aligned trailing cell.

Pass `columns` for a table. Use fixed track sizes. Each row is its own grid,
so an `auto` track sizes to that row's content alone, and the columns do not
line up across rows. Use `minmax(0, 1fr)` for the content column and fixed
widths or `fr` ratios for the rest.

Cells are flex containers with `items-center`. Align their content with
justify classes, such as `class="justify-end"` for a number column.

### What a row renders

A row with `route` renders a router link, a row with `href` a plain link that
opens in the same tab, and a row with a click listener a button. Any other
row is a plain `div`.

A link or button cannot hold other buttons, so a row is either clickable or
holds inline buttons, not both.

### Clickable rows with buttons

To have both, keep the row static and put two layers in it. The first is a
button with `absolute inset-0`, which stretches over the row because rows are
`position: relative`. It is the whole-row target. Every control after it that
handles its own clicks, such as action buttons and tooltip triggers, gets the
`relative` class, which lifts it above the stretched button.

The cells these controls sit in do not matter, but the order does: the
stretched button first, the other controls after it. The controls are its
siblings, not its children, so their clicks never reach it and you do not
need `stopPropagation`. Give the stretched button `type="button"` so it does
not submit a surrounding form, and the row's corner radius so its focus
outline follows the row's corners.
The sites example works this way.

A static row has no hover surface or content inset of its own. Pass `hoverable`
to give it the same hover fill, inset and rounded corners as a clickable row.
The dividers around a hoverable row hide while it is hovered, as they do around
a clickable one.

### Actions that show on hover

`<ListCell reveal="hover">` hides a cell's content until the row is hovered or
holds keyboard focus. The cell keeps its space, so nothing shifts when it
appears. It stays visible while a menu opened from it is open, and always on
touch screens, which have no hover. Use it for a trailing ⋯ menu, as the tasks
example does.

### Dividers

`divider` is `inset`, `full` or `none`. It defaults to `inset` in the feed
layout and `full` when `columns` is set. An `inset` divider starts at the
content column, the text edge. There is no divider above the first row, and
the dividers around a hovered clickable row hide so its rounded surface
stands apart.

### Space between rows

Rows that can show a fill (clickable, selectable, active or `hoverable`) sit
2px apart by default, so a hovered row never touches the open or a selected
row next to it. Static rows stack edge to edge. The divider sits centred in
the space and hides next to a filled row. Group labels and the header add no
extra space.

`gap="none"` stacks every row edge to edge, as static rows do.

Virtual rows step by `rowHeight` plus the gap, so the scroll height stays
exact.

### Row padding and gap

Two CSS variables set the list's spacing:

- `--list-gap`: the space between columns. The default is `0.5rem`.
- `--list-row-padding-x`: the space between a row's edge and its content.

The frappe-ui Tailwind preset has a utility for each: `list-gap-*` and
`list-row-px-*`, on the spacing scale. Put them on the `List`, or on any
parent to set every list inside it. Responsive prefixes work, as in
`max-sm:list-gap-3 sm:list-gap-4`.

By default, clickable rows get `0.75rem` of padding so their rounded hover
surface clears the content. Static rows, the header and group headers get
none, because a header cannot tell whether the rows below it are clickable.
Setting `--list-row-padding-x` gives every row and the header the same value.
So a table with clickable rows and a header needs `list-row-px-3`, or the
header labels sit to the left of the cell text. In a `selectable` list, it
also lines up the select-all checkbox with the row checkboxes.

To let the hover surface reach into the page gutter while the text stays
lined up with the content above, pair `-mx-3` with `list-row-px-3`.

Column widths are not a CSS variable. They come from the `columns` prop, so
each list, nested ones included, has its own columns. Variables that start
with `--_list` are internal and can change in any release.

### Selection

`selectable` shows a checkbox column and makes a row click toggle the row
instead of opening it. `v-model:selection` holds the selected row values.

With a `ListHeader`, a select-all checkbox appears in the header. It is
checked when every row is selected and mixed when only some are, and it
selects or clears all rows. It counts every item passed to `ListRows`, so it
covers rows that virtual scrolling has not mounted.

On a touch screen a selected row also takes a light gray fill. With a mouse the
checkbox alone shows the selection.

`selectable="long-press"` is `selectable` with a mouse. On a touch screen the
checkboxes stay hidden and a tap opens the row. Holding a row selects it and
brings the checkboxes in; taps then toggle rows until the last one is unticked
or the selection is cleared. Long press is hard to find, so also offer another
way in, such as a Select button that sets `selectable` to `true`.

### Selection bar

`ListSelectionBar`, placed inside the `List` after the rows, floats at the
bottom centre of the scroll area while any row is selected. It slides up as it
appears, and appears at once under reduced motion. It shows how many rows are
selected, then your bulk actions from its `#actions` slot, then a button that
clears the selection. Escape clears it too, unless focus is in a menu or dialog.

Pass `total`, the number of rows the selection could cover, to add a "Select
all" button while fewer rows are selected. It emits `select-all`, and your code
selects the rows, including any not loaded yet.

On a phone the button steps aside when the list has a header whose select-all
already covers `total` rows. Room is still tight, so show actions as icons there
and keep their names for screen readers, as the [Leads](./table#leads) example
does.

When the table also scrolls sideways, make the scroll box a size container and
give the bar `class="start-0 w-[100cqw]"`, so it stays in view.

```vue
<List v-model:selection="selection" selectable>
  <ListRows :items="leads" v-slot="{ item, value }">…</ListRows>
  <ListSelectionBar :total="leads.length" @select-all="selectAll">
    <template #actions>
      <Button variant="ghost" icon-left="lucide-trash-2">Delete</Button>
    </template>
  </ListSelectionBar>
</List>
```

### Empty list

The `#empty` slot of `ListRows` renders in place of the rows when `items` is
empty. It has no default content: write the message that fits, such as "No leads
yet" for a new account or "No results" for a search.

### Active row

A list with a detail pane, such as a mail inbox or a file browser, tracks one
open row. Bind `v-model:active` to a row `value`. The list highlights that row
and hides the dividers above and below it.

Clicking a row sets `active`, and the row's own `@click` and `route` still
run. Only one row is active at a time. It is separate from the checkbox
`selection`, and works in both layouts.

```vue
<List v-model:active="openId">
  <ListRows :items="threads" v-slot="{ value }">
    <ListRow :value="value">…</ListRow>
  </ListRows>
</List>
```

### Row values

Selection and the active row use each row's `value`. `ListRows` works out the
value once per item and passes it to its slot as `value`. It reads the item's
`name`, then `id`, then falls back to the index. Pass `row-key` to use another
field, or a function `(item, index) => key`.

The `ListRows` slot receives `{ item, index, value, selected, active }`.
`selected` and `active` are separate states.

### Sorting

`ListHeaderCell` is a plain label, with optional `#prefix` and `#suffix`
slots. A sortable column uses `ListHeaderCellSort` instead. It is controlled:
pass the current `direction` (`asc`, `desc` or `null`) and update your own
sort state in its `click` handler. Your code decides the toggle rules and
whether rows are sorted in the browser or through `useList`'s `orderBy`.

The `#sort-indicator` slot receives `{ direction }` and draws the direction
icon. The cell renders a real button with a tooltip ("Order by name"), and
shows an inactive column's indicator on hover. `align="end"` right-aligns the
cell for a number column and moves the indicator before the label, so the
label lines up with the values below. Plain and sortable cells can sit in the
same header.

### Responsive columns

Pass `columns` as an object keyed by breakpoint to change the template with
the viewport width:

```vue
<List
  :columns="{
    base: ['minmax(0,1fr)', '80px', '64px'],
    md: ['minmax(0,1fr)', '140px', '100px'],
    lg: ['minmax(0,2fr)', '180px', '120px'],
  }"
>
```

`base` is required and applies from zero width. Every other key names a
breakpoint from your Tailwind `screens` and applies from that width up, until
the next key. A breakpoint you leave out keeps the template below it: above,
`sm` uses `base` and `xl` uses `lg`.

Each breakpoint replaces the whole template. Nothing is merged track by track,
so a breakpoint can change the number of tracks as well as their widths.

The switch happens in CSS, at your app's breakpoint values, so the list's
columns and your `md:hidden` classes change at the same width. The markup
rendered on the server is already correct: there is no viewport measurement
and no flash on first paint.

A key can be any kind of Tailwind screen. A `{ min, max }` screen gives a
template that ends where the screen ends, a `{ max }` screen one that applies
below a width, and a `{ raw }` screen one that applies wherever its media
query matches. Each template applies in the same places as that screen's own
classes. Where two screens match at once, the template that wins is the one
whose classes win.

A key that is not one of your screens is ignored. `{ base: […], medium: […] }`
uses `base` at every width, because `medium` names no breakpoint. The type
cannot reject the key, because apps can define their own screens. A
development build warns instead, names the key and lists the screens it could
have been:

```
[frappe-ui] List: `columns` key `medium` is not one of this app's Tailwind
screens (base, sm, md, lg, xl), so its template is ignored and the list keeps
the one below it.
```

Production builds leave the warning out. It needs frappe-ui's Tailwind preset,
which tells the list which screens your app defines. Without the preset every
key above `base` is ignored, and the warning says so.

Fewer tracks never hide a cell. Hide it yourself, with the same classes on the
header cell and the row cells:

```vue
<List
  :columns="{ base: ['minmax(0,1fr)', '64px'], md: ['minmax(0,1fr)', '140px', '100px'] }"
>
  <ListHeader>
    <ListHeaderCell>Member</ListHeaderCell>
    <ListHeaderCell class="max-md:hidden">Role</ListHeaderCell>
    <ListHeaderCell>Since</ListHeaderCell>
  </ListHeader>
  …
</List>
```

### Nested lists

Each `List` has its own columns. A list inside another list uses its own
`columns` prop, or the feed template when it has none. It never takes the outer
list's template.

### Row height

`rowHeight` sets a fixed row height in pixels. Without it, rows size to their
content. It is one number at every width, because virtual scrolling depends on
it. For a list that is not virtual, set responsive heights with height classes
on the rows.

### Virtual rows

With `virtual`, `ListRows` mounts only the rows near the visible part of the
scroll area. The row height comes from the parent `List`'s `rowHeight`.
`overscan` sets how many extra rows mount on each side, and defaults to `6`.

The list scrolls inside the nearest scrollable parent, such as a settings
panel or the page, and keeps that parent's scrollbar.

### Groups

`ListGroup` puts a label row above its rows. Pass the text as `label`, or
replace it with the `#label` slot. `sticky` pins the label to the top of the
scroll area while its rows scroll under it.

`collapsible` turns the whole label row into a toggle, by click or by Enter and
Space. A chevron before the label turns as the group opens, and the number of
rows in the group follows the label. Bind `v-model:open` to control it; groups
start open. The rows fold with a short height transition, at once under reduced
motion. In a `selectable` list the chevron sits in the checkbox column, so the
label stays over the row text. See the grouped table on the [Table](./table)
page.

## Accessibility

The roles follow the header. Without a `ListHeader`, the list has
`role="list"` and each row `listitem`. With one, it has `table`, `row`,
`columnheader` and `cell`, and a sorted column has `aria-sort`.

The active row has `aria-current`. The select-all checkbox is named "Select
all" and reports a mixed state when only some rows are selected. A
`ListGroup` has `role="rowgroup"` and is named by its label.
A collapsible group's toggle is a button with `aria-expanded`, and its folded
rows are `inert`, so focus skips them.

`ListSelectionBar` is a `toolbar` named "Selected rows", and announces its count
as it changes.

<!-- @include: ./list.api.md -->
