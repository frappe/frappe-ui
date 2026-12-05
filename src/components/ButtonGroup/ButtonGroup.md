# ButtonGroup

Joins buttons that belong together into one control: a main action with a menu
beside it, previous and next, or a filter with its clear button.

<ComponentPlayground name="ButtonGroup" />

## Examples

### Split button

A main action with a chevron that opens other ways to do it. The chevron is a
`Button` inside a `Dropdown`, with an `aria-label` that names the menu. While
the main action is loading, the menu is disabled, so a second request cannot
start.

<ComponentPreview name="ButtonGroup-SplitButton" />

### Previous and next

Two icon buttons with `aria-label`s. Each one is disabled at its end of the
list.

<ComponentPreview name="ButtonGroup-Pagination" />

### Filter and clear

An applied filter, and a button that clears it.

<ComponentPreview name="ButtonGroup-FilterClear" />

## Behavior

### Visual join only

`ButtonGroup` only changes how its children look. Each child keeps its own
focus, click, tooltip and accessible name. Tab moves through them one by one.
The group has `role="group"`. Give it an `aria-label` when the children do not
explain the group on their own.

### Children

Put a `Button` in the group, or a component whose trigger is a `Button`, such as
`Dropdown`, `Popover`, `DatePicker` with a `#trigger` slot, or a `Button` with a
`tooltip`. Give all children the same `size`. Mix variants only with care: each
child draws its own variant.

### The join

The children overlap by 1px, and the inner corners are square. On `outline` the
children share one border. On `solid` and `subtle` the seam is a 1px line in the
button's own text color, at 20% on `solid` and 10% on `subtle`, so it reads on
any background. `ghost` has no line. A change of variant moves nothing. The
hovered or focused child is drawn on top, so its border and the gray focus ring
are not cut off. The join uses logical properties, so it is also right in a
right-to-left page.
