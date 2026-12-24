# EmptyState

A placeholder for a list, table or section with nothing in it. It says what is
missing and, when there is something to do, offers the next step.

<ComponentPlayground name="EmptyState" />

## Examples

### First use

Nothing exists yet. An `icon`, a title, a `description` that says what happens
next, and one solid action in `#actions`.

<ComponentPreview name="EmptyState-NoBackups" />

### Two actions

Offer a main action and an alternative path. Put both buttons in `#actions`: the
`solid` main action first, then the `outline` alternative.

<ComponentPreview name="EmptyState-TwoActions" />

### No results

A search or filter found nothing. The title names the cause and the action
undoes it. Use a `subtle` button here: clearing is not the main thing on the
page.

<ComponentPreview name="EmptyState-NoResults" />

### Inside a card

`variant="ghost"` drops the dashed border. Use it where a card, list or panel
already draws a frame, so the empty state is not a box inside a box.

<ComponentPreview name="EmptyState-InsideACard" />

## Behavior

### Content

Only `title` is required. A short title alone, such as "No activity yet", is a
complete empty state. The description is at most `max-w-sm` wide and wraps
centered, so long copy stays readable at any container width.

### Icon

`icon` takes a `lucide-*` string, an emoji or a component, the same as Button's
`icon`. The `#icon` slot replaces the content of the circle, for an illustration
or an `Avatar`. The icon is decorative and hidden from screen readers.

### Actions

`#actions` holds the buttons. They sit centered with an 8px gap and wrap on a
narrow container. Put the main action first and make it `solid`.

### Not a heading

The title is a paragraph, not a heading: an empty state lives inside a page that
already has headings. Wrap it in your own heading if the page needs one.

<!-- @include: ./EmptyState.api.md -->
