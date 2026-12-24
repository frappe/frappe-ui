# Dropdown

A menu of actions that opens from a button. To open a menu on right-click, use
[ContextMenu](./contextmenu) instead.

<ComponentPlayground name="Dropdown" />

## Examples

### More actions button

A plain actions menu with icons. The `button` prop configures the default
trigger `<Button>`.

<ComponentPreview name="Dropdown-Simple" layout="stacked" />

### Row actions

An icon-only `ghost` button on each row of a list opens a grouped menu. The
`#trigger` slot replaces the default button.

<ComponentPreview name="Dropdown-KebabMenu" />

### File menu with shortcuts

The `#item-suffix` slot shows a keyboard shortcut at the end of each row. The
shortcut is a custom `shortcut` field on each item.

<ComponentPreview name="Dropdown-Shortcuts" layout="stacked" />

### Share and move

Groups of actions with nested submenus. "Share" opens a submenu, and "Invite
people" inside it opens another.

<ComponentPreview name="Dropdown-Submenus" />

### Preference toggles

Items with `switch: true` show a switch. The menu stays open, so the user can
change several settings at once.

<ComponentPreview name="Dropdown-Switches" />

### Workspace menu

A custom trigger that shows the app, product name and current user, with
submenus for apps and theme. `selected` marks the current app and theme.

<ComponentPreview name="Dropdown-UserMenu" />

### Long labels

By default the menu grows to fit its longest label. The second menu sets
`--menu-max-width`, so long labels truncate and show the full text on hover.

<ComponentPreview name="Dropdown-LongLabels" />

## Behavior

### Options

`options` is an array of items and groups:

- An item has a `label` and an `onClick`. It can also have an `icon`, a
  `description`, a `theme` (`gray` or `red`), a `route`, `disabled` and
  `selected`.
- An item with `submenu` opens a nested menu. The submenu takes the same array
  shape.
- A group is `{ group, options }`. `hideLabel` hides the group heading.
  Items outside a group form groups without a heading.
- An item with a `condition` shows only while the function returns true. A
  group with no visible items is left out.

### Switch items

An item with `switch: true` shows a switch set to `switchValue`. A click
anywhere on the row, or `Enter` or `Space` on the focused row, calls `onClick`
with the new boolean value and keeps the menu open.

A custom suffix replaces the switch. If the suffix has its own control, connect
that control to `item.onClick`. A click on a button, link, form field or other
focusable element does not also toggle the row.

### Trigger

Without a trigger slot, `Dropdown` renders a `<Button>` with the `button`
props. Its label defaults to "Options". The button stays pressed while the menu
is open.

The `#trigger` and default slots replace the button. They receive
`{ open, disabled, setOpen, close }`. `close()` is shorthand for
`setOpen(false)`.

### Custom rows

Use `#item-prefix`, `#item-label` and `#item-suffix` to change parts of the
standard row. Use the `#item` slot, or `slots: { item: fn }` on a single
option, only when you need to replace the whole row. Those slots render the
outer menu item element themselves, so keep them for exceptional cases.

## Styling hooks

| Variable           | Sets                                        | Default |
| ------------------ | ------------------------------------------- | ------- |
| `--menu-max-width` | the widest the menu and its submenus can be | `none`  |

Set it on the trigger, on any ancestor, or on `:root` for every menu in the
app. The frappe-ui preset has `menu-max-w-*` on the max-width scale:
`class="menu-max-w-80"`. The raw `class="[--menu-max-width:20rem]"` and
`:root { --menu-max-width: 20rem }` work too. The menu reads the value from
its trigger each time it opens. Long labels and descriptions truncate and show
the full text on hover.

## Accessibility

| Keys                                           | Action                                         |
| ---------------------------------------------- | ---------------------------------------------- |
| `Enter` / `Space` / `ArrowDown` on the trigger | Open the menu                                  |
| `ArrowDown` / `ArrowUp`                        | Move focus between items                       |
| `Enter` / `Space`                              | Run the focused item, or open its submenu      |
| `Enter` / `Space` on a switch item             | Toggle it and keep the menu open               |
| `ArrowRight`                                   | Open the focused submenu                       |
| `ArrowLeft`                                    | Close the submenu                              |
| `Escape`                                       | Close the menu and return focus to the trigger |

An icon-only trigger needs a `label` so screen readers can name it.

A switch item has the role `menuitemcheckbox`, and `aria-checked` holds its
value. The switch inside it is hidden from screen readers.

<!-- @include: ./Dropdown.api.md -->
