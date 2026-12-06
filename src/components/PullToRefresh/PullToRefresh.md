# PullToRefresh

A scroll area that reloads its content when the person pulls it down from the
top on a touch screen. Installed apps on iOS get no pull to refresh from the
browser, so a phone page that shows live data needs this one.

<ComponentPreview name="PullToRefresh-Inbox" />

The pull works only with a finger. To try it on a computer, open the browser's
device toolbar and pick a phone.

## Usage

`PullToRefresh` is the element that scrolls. Give it a height, for example
`min-h-0 flex-1` inside a flex column, and put the page's content in it:

```vue
<PullToRefresh class="min-h-0 flex-1" @refresh="reload">
  <ul>…</ul>
</PullToRefresh>
```

## Behavior

### Refresh

When the person lets go past the line, the component calls the `refresh`
handler. When the handler returns a promise, the spinner stays until the promise
settles, then the content moves back up. A pull while a refresh runs does
nothing.

The app decides what a refresh may overwrite. For example, skip the reload while
a form on the page has unsaved changes.

### The gesture

A pull starts only when the content is scrolled to its top. The content follows
the finger at about half speed, up to 110px. The hint says "Pull to refresh",
then "Release to refresh" once letting go would refresh.

A move that is mostly sideways is not a pull, so a swipe between tabs still
works. A pull never starts on a text field, a select or an editable element. A
second finger, or a move that something inside already handled with
`preventDefault()`, ends the pull.

A mouse never pulls, so the component needs no check for screen width.

### Disabled

`disabled` turns the pull off. A refresh that is already running still finishes.

### Translated text

The three hints are props: `pullText`, `releaseText` and `refreshingText`. In a
translated app, pass translated strings:

```vue
<PullToRefresh
  :pull-text="__('Pull to refresh')"
  :release-text="__('Release to refresh')"
  :refreshing-text="__('Refreshing')"
  @refresh="reload"
>
```

### Styling

The root has `data-state`, one of `idle`, `pulling`, `ready` and `refreshing`,
and `data-disabled` when the pull is off. The hint is `[data-slot="indicator"]`
and the content wrapper is `[data-slot="content"]`.

## Accessibility

While a refresh runs, a polite live region says the `refreshingText`, and the
scroll area has `aria-busy="true"`. The visible hint is hidden from screen
readers. Movement is turned off when the person asks for reduced motion.

Pull to refresh is a touch shortcut, and a keyboard or a screen reader cannot
pull. Keep another way to reload the page, such as reloading when the page is
opened.

<!-- @include: ./PullToRefresh.api.md -->
