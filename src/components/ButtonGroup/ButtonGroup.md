# ButtonGroup

Joins buttons that belong together into one control: a main action with a menu
beside it, previous and next, or a filter with its clear button.

<ComponentPlayground name="ButtonGroup" />

## Examples

### Split button

The main action, with a chevron for the other ways to do it. The chevron is a
`Button` inside a `Dropdown`, and its `aria-label` names the menu. While the
post publishes, the menu is disabled, so a second request cannot start.

<ComponentPreview name="ButtonGroup-PageHeader" />

`outline` suits a secondary split button, such as an export next to a report.

<ComponentPreview name="ButtonGroup-ExportSplit" />

### Previous and next

Step through records without going back to the list. Each button has an
`aria-label` and is disabled at its end of the list. The group's `aria-label`
says what the buttons move through.

<ComponentPreview name="ButtonGroup-RecordNavigation" />

### Filter and sort

A filter with its clear button, and a sort field with its direction. The field
opens a `Dropdown` to pick what to sort by. The direction button has a tooltip.

<ComponentPreview name="ButtonGroup-ListToolbar" />

### Editor toolbar

`ghost` icon buttons with tooltips. A pressed mark sets `data-state="active"`
and `aria-pressed`. Separate groups keep related tools together.

<ComponentPreview name="ButtonGroup-EditorToolbar" />

### Date range

A `DatePicker` with a `#trigger` slot sits between previous and next. The picker
wraps its trigger, and the join still reaches the button inside.

<ComponentPreview name="ButtonGroup-DateRange" />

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
button's own text color, at 20% on `solid` and 8% on `subtle`, so it reads on
any background. `ghost` has no line. A change of variant moves nothing. The
hovered or focused child is drawn on top, so its border and the gray focus ring
are not cut off. The join uses logical properties, so it is also right in a
right-to-left page.
