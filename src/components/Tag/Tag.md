# Tag

A small label, such as an applied filter, a selected value or a label on a
record. Unlike [Badge](/docs/components/badge), a tag can be a button: with a
`@click` listener or `dismissible`, it has hover, pressed and focus states.

<ComponentPlayground name="Tag" />

## Examples

### Filters

Each applied filter is a gray `dismissible` tag. `@dismiss` removes it from the
list.

<ComponentPreview name="Tag-Filters" />

### Labels

Labels on a record, here an issue list. Each label is a small gray `outline` tag
with a 6px colored dot in `#prefix`: the dot tells labels apart, and the text
stays neutral so a row of labels stays calm. `size="sm"` keeps the labels below
the row's 13px title.

<ComponentPreview name="Tag-Labels" />

### Recipients

A "To" field of an email. Each person is a `dismissible` gray tag with an
`Avatar` in `#prefix`. Type an email and press Enter or comma to add it;
Backspace in the empty input removes the last person. Tags inside a field use
the default `md` size, the same height as the input line. A 16px avatar is wider
than the 12px prefix box, so `me-0.5` gives it 4px before the name.

<ComponentPreview name="Tag-Recipients" />

## Behavior

### Static or interactive

A tag with no `@click` listener that is not `dismissible` renders as a plain
`<span>`: no tab stop, no button role, no hover or pressed states. Add either
one and it becomes a tab stop. With `@click` it also takes the button role, and
Enter or Space clicks it. The root is never a `<button>`, because the × is one.

### Dismissing

`dismissible` shows a × after the label. Clicking the ×, or pressing Delete or
Backspace while the tag has focus, emits `dismiss`. The × is a button named
"Remove" plus the label for screen readers. It is not a tab stop of its own. The
tag does not remove itself; the parent does. A click on the × does not also fire
a `click` on the tag, so the rest of the tag can do something else, such as open
the filter. Screen readers hear "Press Delete to remove" as the tag's
description.

When the parent removes a tag dismissed from the keyboard, focus falls back to
the page. Call `focus()` on a neighbouring tag's ref, so a keyboard user can
keep working through a row of filters.

### Label and slots

`label` takes a string or a number. The default slot replaces it. `#prefix` and
`#suffix` place an icon or dot before and after the label. Content is 12px
unless it sets its own size, such as `size-1.5` for a dot; the × comes after
`#suffix`.

### Disabled

`disabled` dims the tag to 50%, drops its hover and pressed states, takes it out
of the tab order and stops `dismiss`.

### Unsupported values

A `theme`, `variant` or `size` outside the supported values falls back to the
default (`gray`, `subtle`, `md`) and logs a warning in development.

<!-- @include: ./Tag.api.md -->
