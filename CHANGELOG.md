# frappe-ui

## 1.4.0

### Minor Changes

- ButtonGroup: a new component that joins buttons, and components whose trigger
  is a button, into one control, such as a split button, previous and next, or a
  filter with its clear button. It is a visual join only: each child keeps its
  own focus, click and name.
  [#1392](https://github.com/frappe/frappe-ui/pull/1392)
- Calendar (experimental): two new config options for the Day and Week views.
  `labelsOutsideBox` draws the box round the hours alone, with its top edge
  pinned while they scroll, and puts the hour labels and the all-day row outside
  it. `hideEmptyAllDay` leaves out the all-day row when nothing in view is
  all-day. The gutter width can be set with the `--calendar-gutter` CSS
  variable, and the hour labels, weekday names and the all-day label are a step
  darker. [#1447](https://github.com/frappe/frappe-ui/pull/1447)
- Calendar (experimental): the new `isUnanswered` event field draws an invite
  the viewer has not answered as an outline in the calendar's colour.
  [#1445](https://github.com/frappe/frappe-ui/pull/1445)
- Calendar (experimental): a `weekStart` config (0 = Sunday to 6 = Saturday)
  opens the Week, Month and Agenda views on any day of the week. The default
  stays Sunday. [#1458](https://github.com/frappe/frappe-ui/pull/1458)
- Charts: `deltaDirection`, `deltaTone` and `formatCardDelta` are exported, so a
  change shown outside a `NumberCard`, such as in a table cell, reads its
  direction, tone and text the way the card does.
  [#1421](https://github.com/frappe/frappe-ui/pull/1421)
- Combobox: `--menu-max-width` caps the width of the list, as it does for
  Dropdown, so long options truncate and show the full text on hover.
  [#1420](https://github.com/frappe/frappe-ui/pull/1420)
- DatePicker: below 640px wide, the calendar opens in a bottom sheet that it
  fills, with Clear and Today buttons, instead of a popover.
  [#1401](https://github.com/frappe/frappe-ui/pull/1401)
- BottomSheet, Dialog: the phone's Back now closes the top open sheet, or a
  dialog below the `sm` breakpoint, instead of leaving the page; the new
  `useDismissOnBack` composable gives the same Back to an app's own overlays. An
  app that already closes its sheets or dialogs on Back must drop that code, or
  Back has to be pressed twice.
  [#1403](https://github.com/frappe/frappe-ui/pull/1403)
- Popover, Tooltip, HoverCard, Dropdown, Select, Combobox, MultiSelect,
  DatePicker, TimePicker, MultiEmailInput and the editor menus (`options.side`):
  `side` also takes `inline-start` and `inline-end`, which open on the left in
  LTR and on the right on a `dir="rtl"` page (and the other way round for
  `inline-end`). [#1367](https://github.com/frappe/frappe-ui/pull/1367)
- Markdown: new component renders Markdown as sanitized HTML in the editor's
  `prose-v3` styles. [#1371](https://github.com/frappe/frappe-ui/pull/1371)
- PullToRefresh: a new scroll area that calls `@refresh` when the person pulls
  it down from the top on a touch screen, and shows a spinner until the returned
  promise settles. [#1402](https://github.com/frappe/frappe-ui/pull/1402)
- Tailwind preset: the new `ring-surface-*` and `ring-offset-surface-*` classes
  draw in the theme's surface colors, and a `ring` with no color is now the
  default border gray instead of Tailwind's blue. If you relied on the blue, set
  a color, such as `ring-outline-blue-3`.
  [#1429](https://github.com/frappe/frappe-ui/pull/1429)
- Tag: a new component for small labels, filters and removable chips. It has
  Badge's `variant`, `theme` and `size` axes, a `dismissible` × and keyboard
  dismiss with Delete or Backspace.
  [#1215](https://github.com/frappe/frappe-ui/pull/1215)
- Tree: the new `activate` event fires with the node when a leaf row is clicked,
  or Enter or Space is pressed on it.
  [#1389](https://github.com/frappe/frappe-ui/pull/1389)
- useLongPress: new composable that runs a callback when a touch or pen press is
  held, for phone context actions such as entering Select mode on a list row.
  [#1423](https://github.com/frappe/frappe-ui/pull/1423)

### Patch Changes

- Calendar (experimental): a clicked event is marked active at once. Only
  opening it still waits to see whether a double click follows.
  [#1405](https://github.com/frappe/frappe-ui/pull/1405)
- Calendar (experimental): the Agenda view's week headings write their dates day
  first ("6 – 12 Sep", "27 Sep – 3 Oct").
  [#1450](https://github.com/frappe/frappe-ui/pull/1450)
- Calendar (experimental): week and day events follow the app's cursor rule like
  month and agenda events, and a dropped all-day event no longer wobbles where
  it lands. [#1452](https://github.com/frappe/frappe-ui/pull/1452)
- Calendar (experimental): events show their state by fill and outline in the
  calendar's colour: drafts dashed, declined and cancelled events a grey outline
  with the title struck through. Titles and times take the calendar's colour,
  and the colour bar and the fade on past events are gone.
  [#1445](https://github.com/frappe/frappe-ui/pull/1445)
- Calendar (experimental): hovering an event that is drawn in more than one week
  or day deepens every piece of it, not only the one under the pointer.
  [#1410](https://github.com/frappe/frappe-ui/pull/1410)
- Calendar (experimental): an event icon sits 4px from the title instead of 8px,
  so narrow pills keep more of their title.
  [#1405](https://github.com/frappe/frappe-ui/pull/1405)
- Calendar (experimental): the Month view writes the first of a month day first
  ("1 Dec"), and draws the dates of the days it shows from the months either
  side in a lighter ink. [#1443](https://github.com/frappe/frappe-ui/pull/1443)
- Calendar (experimental): the month grid's drag class no longer fails type
  checks in apps when an event id is a number.
  [#1453](https://github.com/frappe/frappe-ui/pull/1453)
- Calendar (experimental): grabbing a month-view event near its edge to move it
  no longer selects text on the page.
  [#1459](https://github.com/frappe/frappe-ui/pull/1459)
- Calendar (experimental): dragging an event in month view moves the event
  itself into the cell under the pointer, as the week view does, with no faded
  copy left behind. Esc cancels a drag.
  [#1452](https://github.com/frappe/frappe-ui/pull/1452)
- Calendar (experimental): an orange calendar's event bar is drawn in its own
  orange, not a pale outline tint.
  [#1405](https://github.com/frappe/frappe-ui/pull/1405)
- Calendar (experimental): a draft or an unanswered invite tints in its own
  colour on hover and a step deeper when open, instead of grey on hover and the
  calendar's colour when open. A declined event stays grey in both.
  [#1449](https://github.com/frappe/frappe-ui/pull/1449)
- Calendar (experimental): on a phone, Week and Month pills drop the icon, set
  the title at 11px and fade it at the edge instead of an ellipsis, so they show
  about twice as many letters.
  [#1445](https://github.com/frappe/frappe-ui/pull/1445)
- Calendar (experimental): Month pills and Agenda rows show the pointer cursor,
  as Week and Day pills already do.
  [#1405](https://github.com/frappe/frappe-ui/pull/1405)
- Calendar (experimental): in a short event's one-line row, the time stays whole
  until the title is down to its first letter. Before, both could end in an
  ellipsis. [#1454](https://github.com/frappe/frappe-ui/pull/1454)
- Calendar (experimental): the Week and Day views open with the current time in
  view, an hour or two below the top, instead of always at 3 pm. Today and the
  arrows bring it back into view when they land on today. Other weeks and days
  open at `scrollToHour`, which now defaults to 8.
  [#1460](https://github.com/frappe/frappe-ui/pull/1460)
- Calendar (experimental): an outlined event stacked on another lines up with it
  instead of stepping in, so two unanswered invites no longer draw a ring inside
  a ring. [#1445](https://github.com/frappe/frappe-ui/pull/1445)
- Calendar (experimental): going back to a month that fits, for example with
  Today, no longer scrolls it down to its last week.
  [#1451](https://github.com/frappe/frappe-ui/pull/1451)
- Charts: line and bar charts no longer make an RTL page about 10,000px wide;
  the hidden element that measures axis labels now sits off the start side.
  [#1430](https://github.com/frappe/frappe-ui/pull/1430)
- DateRangePicker: typing an invalid or unavailable date now restores the
  selected range instead of clearing or half changing it.
  [#1446](https://github.com/frappe/frappe-ui/pull/1446)
- Dialog: a `Dialog.Description` placed in the default slot is announced to
  screen readers again (`aria-describedby` was being dropped).
  [#1394](https://github.com/frappe/frappe-ui/pull/1394)
- Editor: an image with a caption, alone in its paragraph, is now saved as a
  `<figure>` with a `<figcaption>`, so mail clients and pages that render the
  saved HTML show the caption. Other images are saved as before.
  [#1406](https://github.com/frappe/frappe-ui/pull/1406)
- FloatingWindow: a floating window now stays inside the page when a side panel
  docked beside it narrows the page, instead of sitting underneath the panel. It
  keeps a gap from the panel and from the screen edges, and a window floated by
  the host through `v-model:mode` is pulled back on screen like one popped out
  from its own button. [#1427](https://github.com/frappe/frappe-ui/pull/1427)
- Tabs and TabButtons: the ghost track has no background of its own, so it takes
  the colour of whatever it sits on. On a dialog, sheet or popover in dark mode
  it no longer shows as a darker band.
  [#1472](https://github.com/frappe/frappe-ui/pull/1472)
- Form fields: error text under a field now has enough contrast to read easily,
  in light and dark mode. It uses the same red as `ErrorMessage`.
  [#1407](https://github.com/frappe/frappe-ui/pull/1407)
- Editor: two lists of the same kind now merge only when an edit brings them
  together; pasted, loaded and undone content keeps its separate lists, so call
  `joinAdjacentLists()` if your app relied on the editor repairing split lists
  on open. [#1470](https://github.com/frappe/frappe-ui/pull/1470)
- List: the open row (`v-model:active`) uses the lighter `surface-gray-2`, one
  step over the hover surface.
  [#1471](https://github.com/frappe/frappe-ui/pull/1471)
- createListResource: a `resourceFetcher` passed in its options now sends the
  list's requests, as it already did for `createResource`.
  [#1396](https://github.com/frappe/frappe-ui/pull/1396)
- MobileNavItem, SidebarItem, SidebarRailItem: count an item as the current page
  only when its route and params match, so a tab or sidebar item for another
  list or space opens it. [#1415](https://github.com/frappe/frappe-ui/pull/1415)
- Editor: pasting Markdown, or HTML with an image, no longer adds an empty
  paragraph between blocks.
  [#1470](https://github.com/frappe/frappe-ui/pull/1470)
- createResource, createListResource: an answer that arrives after the answer to
  a newer call no longer replaces the newer data, error or cache. Answers that
  arrive in order behave as before, and every call still runs its own callbacks.
  [#1390](https://github.com/frappe/frappe-ui/pull/1390)
- Avatar: on `dir="rtl"` pages the `#indicator` dot and its cut-out sit on the
  bottom-left corner, and the cut-out follows the avatar's own direction inside
  nested `dir` blocks. [#1367](https://github.com/frappe/frappe-ui/pull/1367)
- Calendar (experimental): on `dir="rtl"` pages days, multi-day bars, the hour
  labels and the now marker run right to left. Dragging an event, the arrow-key
  shortcuts and the previous/next buttons follow the reading direction.
  [#1367](https://github.com/frappe/frappe-ui/pull/1367)
- Editor: on `dir="rtl"` pages the table of contents indents from the right, the
  undo and redo buttons mirror, and ArrowLeft adds a column in the table size
  picker. [#1367](https://github.com/frappe/frappe-ui/pull/1367)
- FloatingWindow (experimental): on `dir="rtl"` pages it opens and minimizes to
  the bottom-left corner. [#1367](https://github.com/frappe/frappe-ui/pull/1367)
- Rating: on `dir="rtl"` pages a half star fills from the right, clicking the
  right half of a star picks the half value, and ArrowLeft raises the rating.
  [#1367](https://github.com/frappe/frappe-ui/pull/1367)
- ThemeSwitcher (experimental): the theme preview keeps its drawn window left to
  right on `dir="rtl"` pages.
  [#1367](https://github.com/frappe/frappe-ui/pull/1367)
- Skeleton: blocks have rounded corners by default; any radius class, such as
  `rounded-full` or `rounded-none`, replaces it (fix).
  [#1426](https://github.com/frappe/frappe-ui/pull/1426)
- Fix `TimePicker` option selection in Safari where blurring the input on click
  closed the popover before the option click fired.
  [#1440](https://github.com/frappe/frappe-ui/pull/1440)
- Tooltip and HoverCard: tabbing into a `TextInput` inside the trigger opens the
  popup and keeps the browser's select-all, so typing replaces the value instead
  of appending to it, also for `type="number"`, email and date fields.
  [#1393](https://github.com/frappe/frappe-ui/pull/1393)
- Tree: Enter or Space on a button or input inside a row now reaches that
  control, instead of opening, closing or activating the last focused row.
  [#1389](https://github.com/frappe/frappe-ui/pull/1389)

## 1.3.0

### Minor Changes

- Uploads can now send large files in pieces. Set
  `setConfig('uploadChunkSize', bytes)`, or pass `chunkSize` to one upload, and
  files larger than that go to the server one piece per request. A proxy's
  request size limit no longer blocks them. Without the setting, every file is
  still sent in one request. Chunked uploads need Frappe v17 or later.
  `FileUploader` and `FileUploadHandler` use the same upload code, so they
  support it too. [#1369](https://github.com/frappe/frappe-ui/pull/1369)
- Inputs with an `error` show a red border. New prop: Spinner `label`.
  Accessibility fixes across Avatar, Badge, Breadcrumbs, Button, Divider,
  DatePicker, BottomSheet, ItemListRow, Spinner, LoadingText, the shells,
  Password, FormControl, Select and FileUploader.
  [#1226](https://github.com/frappe/frappe-ui/pull/1226)
- DatePicker, DateRangePicker: `weekStart` sets the first day of the week.
  [#1379](https://github.com/frappe/frappe-ui/pull/1379)
- DatePicker, DateTimePicker and DateRangePicker now read typed phrases such as
  `tomorrow`, `next friday`, `in 3 days` or `may 4`. DateRangePicker also reads
  `this week`, `last 7 days`, `since may 4` and `may 4 to may 26`. Set
  `:natural-language="false"` to turn this off.
  [#1101](https://github.com/frappe/frappe-ui/pull/1101)
- OpenUI: the new `frappe-ui/experimental/openui` entry exports a `library` and
  `promptOptions` for `@openuidev/vue-lang`, so a model can answer in OpenUI
  Lang that renders as frappe-ui components. Install `@openuidev/vue-lang` and
  `zod` to use it. [#1329](https://github.com/frappe/frappe-ui/pull/1329)
- Dropdown, ContextMenu: the `--menu-max-width` CSS variable (preset utility
  `menu-max-w-*`) caps the menu and submenu width. Truncated item labels and
  descriptions show the full text on hover.
  [#1180](https://github.com/frappe/frappe-ui/pull/1180)
- DesktopShell: new `navSide` prop (`'left' | 'right'`, default `'left'`). On
  `'right'` the shell draws the navigation on the right and `SidebarRailItem`
  opens its tooltip toward the content and moves its active bar to the outer
  edge, and a collapsed `SidebarItem` opens its tooltip toward the content.
  [#1355](https://github.com/frappe/frappe-ui/pull/1355)
- useList: `filters` also takes an array of `[fieldname, operator, value]`
  triples, so one field can have more than one condition.
  [#1146](https://github.com/frappe/frappe-ui/pull/1146)

### Patch Changes

- Button: an explicit `aria-label` wins over the `label` for the accessible
  name. [#1372](https://github.com/frappe/frappe-ui/pull/1372)
- Calendar: `currentDay` names the day the calendar shows after a jump to
  another month, also when that day sits in the same cell of its month grid.
  [#1342](https://github.com/frappe/frappe-ui/pull/1342)
- Charts: a tap shows the tapped mark's tooltip until the next touch elsewhere.
  [#1380](https://github.com/frappe/frappe-ui/pull/1380)
- CommandPalette: a row stays highlighted when the rows change under the same
  query or the pointer leaves, and closing no longer pulls focus out of a field
  a picked command focused.
  [#1382](https://github.com/frappe/frappe-ui/pull/1382)
- CommandPalette rows use regular weight text (`text-base`) instead of medium.
  [#1388](https://github.com/frappe/frappe-ui/pull/1388)
- `useCall`, `useDoc` and `useList` now send the headers from
  `setConfig('requestHeaders')`, as `call` and `frappeRequest` already did. This
  lets an app that signs in with a token send its `Authorization` header from
  the composables too. A function there is called again for every request, so it
  picks up a renewed token.
  [#1383](https://github.com/frappe/frappe-ui/pull/1383)
- DateRangePicker: closing the panel without picking no longer changes the range
  when `format` contains a comma, such as `MMM DD, YYYY`.
  [#1325](https://github.com/frappe/frappe-ui/pull/1325)
- DatePicker: forward `aria-label` and `aria-labelledby` to the inner input
  element [#1347](https://github.com/frappe/frappe-ui/pull/1347)
- DatePicker: a typed date without a year, such as `15 oct`, now resolves to the
  current year. It used to resolve to 2001 in Chrome.
  [#1343](https://github.com/frappe/frappe-ui/pull/1343)
- Dialog: a dialog without a title gets a hidden one for screen readers, and
  drops `aria-describedby` when it shows no `message`, so neither points at a
  missing element. [#1089](https://github.com/frappe/frappe-ui/pull/1089)
- `frappe-ui/vitepress`: the site header's light/dark/system picker is now a
  one-click toggle. It flips the scheme the page shows, and goes back to
  `system` when the result matches the OS scheme.
  [#1179](https://github.com/frappe/frappe-ui/pull/1179)
- Editor menus: buttons no longer show as disabled before the editor is first
  focused. [#1352](https://github.com/frappe/frappe-ui/pull/1352)
- Editor menus: the Paragraph button no longer shows as disabled while it is
  pressed. [#1352](https://github.com/frappe/frappe-ui/pull/1352)
- Editor: a pasted YouTube, Figma, Google Docs or other embeddable URL now stays
  a link. A small prompt at the link offers to embed it instead. Before, the URL
  became an embed at once, and a server that strips iframes lost the link.
  [#1381](https://github.com/frappe/frappe-ui/pull/1381)
- FileUploader: picking the same file again, such as after a failed upload, now
  starts a new upload. [#1337](https://github.com/frappe/frappe-ui/pull/1337)
- Image viewer: the controls bar and the caption stay clear of the phone's
  status bar and home bar in an installed web app.
  [#1376](https://github.com/frappe/frappe-ui/pull/1376)
- Fonts: Inter now renders currency signs (₹, ₱, ₺, ₽ and others) and general
  punctuation, which used to fall back to a system font or a missing-glyph box.
  [#1386](https://github.com/frappe/frappe-ui/pull/1386)
- ListRows: `virtual` rows inside a `ScrollArea` render and window against its
  viewport. Before, the list stayed empty.
  [#1145](https://github.com/frappe/frappe-ui/pull/1145)
- Icons: Apps can use new Lucide icons such as `square-dimensions` in Vue
  templates and Tailwind classes.
  [#1375](https://github.com/frappe/frappe-ui/pull/1375)
- MultiSelect: clicking the label of an open MultiSelect closes it instead of
  opening it again. [#908](https://github.com/frappe/frappe-ui/pull/908)
- Data fetching: when a different user signs in, frappe-ui deletes the previous
  users' cached docs, lists and calls from IndexedDB on the first cached access.
  A shared browser no longer keeps other accounts' data. The guest cache stays.
  [#1006](https://github.com/frappe/frappe-ui/pull/1006)
- RTL: editor code blocks and link URLs stay left to right; arrow keys and
  swipes in the image viewer and table cells, "Insert column left/right", the
  table context menu, editor popups and dialogs, Tabs, the bidirectional Slider
  fill and the ListView group chevron follow the page direction. The exported
  editor commands `TableAddColumnBefore` ("Insert column left") and
  `TableAddColumnAfter` ("Insert column right") now insert by screen side: on an
  RTL page `TableAddColumnBefore` adds the column after the current one in
  document order, and `TableAddColumnAfter` adds it before. Apps that use these
  commands in their own menus will see them switch sides on RTL pages.
  [#1364](https://github.com/frappe/frappe-ui/pull/1364)
- RTL: components lay out, point and position correctly on a `dir="rtl"` page.
  [#1363](https://github.com/frappe/frappe-ui/pull/1363)
- SettingsHeader: a gray line shows under the header once the panel's
  `SettingsBody` scrolls, so content no longer runs up under the title and
  description. The line takes no space, so the header keeps its height, and it
  covers a bottom border of the header's own content (column labels) instead of
  doubling it. [#1350](https://github.com/frappe/frappe-ui/pull/1350)
- useKeyboardShortcut: ignore shortcuts when typing in inputs or textareas
  inside open shadow roots.
  [#1365](https://github.com/frappe/frappe-ui/pull/1365)
- SidebarRailItem: the count badge is drawn inside its item, so it moves and
  clips with the item while a scroll area moves. The pill stays within the
  item's width, so a scrolling container that shows the whole item shows the
  whole pill. Give the container 8px of padding above the first item.
  [#1271](https://github.com/frappe/frappe-ui/pull/1271)
- Combobox: appending server search results preserves the current scroll
  position and keyboard highlight.
  [#1341](https://github.com/frappe/frappe-ui/pull/1341)
- Toast: the action button label is centered in the button.
  [#1335](https://github.com/frappe/frappe-ui/pull/1335)
- Toast: a toast fired before the app mounts now shows once the `ToastProvider`
  mounts. [#1062](https://github.com/frappe/frappe-ui/pull/1062)
- Toast: toasts sit above `MobileShell`'s nav bar instead of covering it. Other
  apps can lift them with the `--toast-offset-bottom` CSS variable.
  [#1330](https://github.com/frappe/frappe-ui/pull/1330)
- Tooltip and HoverCard: focusing a field inside the trigger, such as a
  `TextInput`, no longer drops focus when the popup mounts, and a trigger
  removed with an open Popover no longer mounts its popup.
  [#1387](https://github.com/frappe/frappe-ui/pull/1387)
- Tooltip: leaving a trigger before the first hover delay expires cancels the
  tooltip. [#1370](https://github.com/frappe/frappe-ui/pull/1370)
- Tree: keyboard focus now shows a ring around only the focused row.
  [#1344](https://github.com/frappe/frappe-ui/pull/1344)
- Tree: a change to `v-model:expanded` or another prop now redraws only the rows
  it affects, not every row.
  [#1357](https://github.com/frappe/frappe-ui/pull/1357)
- Editor: an image or video that is still uploading, or failed to upload, is no
  longer written to the editor's `v-model` value or `change` event. Saved
  content used to keep it as an empty `<video>` that loaded back as "This video
  hasn't yet been uploaded." with nothing to retry. A `<video>` without a `src`
  in existing content is now ignored when it loads. `upload()`, `useFileUpload`
  and `FileUploadHandler` now report a 413 from a proxy as a file that is too
  big, with the file's size, instead of "Upload failed".
  [#1369](https://github.com/frappe/frappe-ui/pull/1369)
- useDoc: `setValue.submit(values)` is optimistic again, as
  `createDocumentResource` was. When the document is loaded, `doc` and matching
  `useList` rows show the values at once, and a failed submit reverts them. The
  optimistic value is also written to the IndexedDB cache until the response
  lands. [#1189](https://github.com/frappe/frappe-ui/pull/1189)
- useNewDoc: a numeric `name` from an autoincrement doctype becomes a string, in
  the resolved doc and in the store.
  [#1048](https://github.com/frappe/frappe-ui/pull/1048)

## 1.2.0

### Minor Changes

- Experimental: the v0 `TextEditor` family is removed from
  `frappe-ui/experimental`. This removes `TextEditor`, `TextEditorBubbleMenu`,
  `TextEditorFixedMenu`, `TextEditorFloatingMenu`, `TextEditorContent`,
  `createEditorButton`, `ImageExtension`, `createSuggestionExtension` and their
  types. Use `frappe-ui/editor`; the migration guide's Editor section shows how.
  [#1349](https://github.com/frappe/frappe-ui/pull/1349)
- SettingsRow: the new `#description` slot replaces the `description` text, for
  a description that holds markup such as a link.
  [#1326](https://github.com/frappe/frappe-ui/pull/1326)

### Patch Changes

- DatePicker, DateTimePicker and DateRangePicker: with a `format`, a typed date
  of numbers alone reads in that format's day-month-year order. Under
  `DD-MM-YYYY`, `3-11-2026`, `3/11/26` and `03.11.2026` are 3 November, not 11
  March. A date-time can be typed without its seconds or its time, and with
  AM/PM in either case. DatePicker and DateTimePicker no longer write a value on
  a focus and blur with no edit, so a format that hides the seconds keeps them.
  [#1339](https://github.com/frappe/frappe-ui/pull/1339)
- Vite: `frappeTypes` finds doctype files in one pass over the app and skips
  `node_modules` and dot folders. Type generation on dev start no longer takes
  minutes in apps with a large `node_modules`.
  [#1331](https://github.com/frappe/frappe-ui/pull/1331)
- Editor: an embed's `src` is now checked against the embed allowlist when the
  content is loaded as JSON, set with `setContent`, or received from a
  collaborator, not only when it is parsed from HTML. Embeds that point to the
  app's own origin are refused.
  [#1348](https://github.com/frappe/frappe-ui/pull/1348)
- Editor: pasted HTML and pasted markdown are parsed in a separate document, so
  event handlers in the pasted markup do not run.
  [#1348](https://github.com/frappe/frappe-ui/pull/1348)
- IconPicker: the icons in the grid and the field now use the theme's text
  colours, so they show in dark mode.
  [#1336](https://github.com/frappe/frappe-ui/pull/1336)
- dialog: `prompt` loads its form inputs on first use, so they are no longer in
  every app's first download.
  [#1353](https://github.com/frappe/frappe-ui/pull/1353)
- Tooltip, HoverCard: the popup mounts on the first hover or focus of the
  trigger, so long lists of them render much faster.
  [#1353](https://github.com/frappe/frappe-ui/pull/1353)
- SidebarItem, SidebarRailItem, MobileNavItem, Breadcrumbs, ListRow and
  CommandPaletteItem: an `href` is rendered only when it is relative or uses
  `http`, `https`, `mailto` or `tel`. Other schemes leave the link without an
  `href`. To open an app link such as `slack:` or `zoommtg:`, open it from a
  click handler instead. [#1348](https://github.com/frappe/frappe-ui/pull/1348)
- Tailwind preset: `truncate` now clips only horizontally, so a tight line
  height no longer cuts off descenders. Add `overflow-hidden` to an element that
  relied on `truncate` to hide extra lines vertically, or to keep the old
  position of an inline-block `truncate`.
  [#1338](https://github.com/frappe/frappe-ui/pull/1338)

## 1.1.0

### Minor Changes

- Charts: `DonutChart` and `PercentageBarChart` take `order: 'rows'`, which
  draws the slices in the order the rows arrive instead of biggest first, for
  ordered categories such as ageing buckets.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- Charts: new `CalendarHeatmapChart` colors one cell per day, laid out by week
  and weekday, in bands of twelve months past a year.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- Charts: `ChartContainer` takes `centered`, which centres a plot as tall as its
  content together with its legend in the height to spare; `PercentageBarChart`
  uses it, so its legend stays under the bar.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- Charts: the legend now takes one row at most; when the series do not fit, it
  shows the largest ones and a "+N more" button that lists every series, largest
  first, with a search field past 15.
  [#1294](https://github.com/frappe/frappe-ui/pull/1294)
- Charts: colors given as a CSS variable, such as `var(--brand)` in `palette`,
  `seriesConfig` or a reference line, now resolve against the chart's element
  and follow theme changes.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- Charts: a value axis whose values are all whole numbers now ticks in whole
  numbers, so a small count no longer reads 0.5 or 1.5; the new `integer` option
  on `yAxis`, `y2Axis` and a scatter's axes turns it on or off.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- Charts: `DonutChart` takes `colors`, a map from category value to color, so a
  slice such as "Overdue" keeps its color whatever its size.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- Duration: the new `largestUnit` and `smallestUnit` props show days
  (`1d 2h 3m 4s`) or round to the minute, and the input reads `1d` and `2 days`.
  A minute field reads a bare `15` as 15 minutes and `1:30` as 1h 30m.
  `formatDuration` and `parseDuration` take the same units as an optional last
  argument, and the `DurationUnits` type is exported.
  [#1320](https://github.com/frappe/frappe-ui/pull/1320)
- MultiSelect: the new `highlight` event reports the highlighted option, or
  `null` once the popover closes.
  [#1298](https://github.com/frappe/frappe-ui/pull/1298)
- NumberCard: `progress` draws a bar for how far the reading has come towards a
  whole. [#1309](https://github.com/frappe/frappe-ui/pull/1309)
- Charts: new `PercentageBarChart` draws a breakdown as one bar, from the same
  rows and props as `DonutChart`.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- Charts: a reference line now stretches its value axis, so a goal above the
  data stays in view instead of not being drawn.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- Stepper: the new `Stepper` component shows progress through ordered steps,
  with sub-steps, skipped steps, and a running or failed current step. It ships
  from `frappe-ui/experimental` while its API is refined.
  [#1276](https://github.com/frappe/frappe-ui/pull/1276)
- Charts: `useChart` also returns the measured plot `height`.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)

### Patch Changes

- Avatar: the gap around the `#indicator` content is now cut out of the avatar,
  so it shows the surface behind the avatar (a hovered row, a popover, a dialog)
  instead of the page color.
  [#1311](https://github.com/frappe/frappe-ui/pull/1311)
- Charts: a `DonutChart` or `PercentageBarChart` with one slice now names it and
  its share in the legend.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- Charts: series named by a `splitBy` value and axis titles now print as given,
  without capitalizing. [#1293](https://github.com/frappe/frappe-ui/pull/1293)
- Charts: a value axis raised a tick to fit a label keeps its tick step, so the
  new end lands on a tick.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- Charts: a category axis too crowded to tilt every label now lays its labels
  flat and labels every few categories, keeping the first and the last, instead
  of tilting them and dropping the ones that collide.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- Charts: a category label printed by `xAxis.format` is now truncated in the
  middle when it is too long, like an unformatted label, instead of losing its
  end. [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- Vite plugin: `codeLanguages` now works on Vite 8, where the dev server's
  dependency scan failed with `Not implemented`.
  [#1301](https://github.com/frappe/frappe-ui/pull/1301)
- Combobox: a disabled input-mode combobox now draws its value in the muted
  disabled ink, as Select does.
  [#1318](https://github.com/frappe/frappe-ui/pull/1318)
- Combobox: in `trigger="button"` mode, a value that is not in the loaded
  options shows as text instead of the placeholder. An empty string value with
  no matching option still shows the placeholder.
  [#1209](https://github.com/frappe/frappe-ui/pull/1209)
- Dialog: `dialog.prompt` now focuses its first text or textarea field when it
  opens, and Enter in a single-line field submits it.
  [#1275](https://github.com/frappe/frappe-ui/pull/1275)
- Charts: a donut whose only non-zero slice is the whole draws a closed ring,
  and zero slices take no gap on the ring while staying in the legend.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- Charts: a breakdown's shares add up to 100% in `DonutChart`'s legend, tooltip
  and labels, and `DonutSliceEvent.percent` is now that rounded whole-number
  share. [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- Editor: resizing an image, video or embed now snaps to 25%, 50%, 75% and full
  width, to the media's original size, and to the width of other media in the
  document, with a guide line and a width label while you drag; hold Alt to
  resize freely. [#1316](https://github.com/frappe/frappe-ui/pull/1316)
- Editor: content set from outside through `v-model` no longer adds an undo
  step, so undo cannot wipe a document that loaded after the editor mounted.
  [#1299](https://github.com/frappe/frappe-ui/pull/1299)
- useCall, useIsolatedCall: a `GET` request now sends object and array params as
  JSON in the query string, so Frappe can parse them.
  [#1233](https://github.com/frappe/frappe-ui/pull/1233)
- HeatmapChart: when no value is negative, the color scale now starts at 0
  instead of at the smallest value, so the smallest cell no longer draws as pale
  as an empty one; set `min` for the old scale.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- Dropdown, ContextMenu: rows in a group now have a 1px gap between them, so a
  highlighted row next to a selected row no longer looks like one block.
  [#1274](https://github.com/frappe/frappe-ui/pull/1274)
- Dropdown, ContextMenu: a menu taller than the space on screen now scrolls
  instead of running off the edge.
  [#1300](https://github.com/frappe/frappe-ui/pull/1300)
- MultiEmailInput: chips now use the design system's tag size, with a 20px
  height, a 12px avatar and a 12px close icon. The suggestion list no longer
  opens empty: it stays closed on focus when there is nothing to suggest, and
  while a typed address matches nothing, unless `emptyText` or the `empty` slot
  is set. A click reopens it after Escape.
  [#1306](https://github.com/frappe/frappe-ui/pull/1306)
- MultiSelect: a checked row is no longer filled grey; its checkbox shows the
  state. [#1298](https://github.com/frappe/frappe-ui/pull/1298)
- MultiSelect: attributes such as `aria-label` reach the trigger, as on Select,
  and the list takes its name from `label` or `aria-label`.
  [#1298](https://github.com/frappe/frappe-ui/pull/1298)
- NumberCard: a card with no title, `title-suffix` or `actions` no longer leaves
  an empty row above the number.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- NumberCard: a delta that prints as zero, such as `0.04` shown as "0%", now
  reads as flat: no arrow, neutral tone.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- Stepper: an app that scans frappe-ui's Tailwind content globs now gets the
  classes `Stepper` from `frappe-ui/experimental` draws with, so it no longer
  renders unstyled. [#1308](https://github.com/frappe/frappe-ui/pull/1308)
- Switch: disabled switches use distinct backgrounds for on and off states.
  [#1292](https://github.com/frappe/frappe-ui/pull/1292)
- Charts: `xAxis.format` on a time axis prints the date in the tooltip and no
  longer flattens the levelled tick labels.
  [#1307](https://github.com/frappe/frappe-ui/pull/1307)
- useList, useCall: a request that a newer request replaces, such as the first
  of two quick `reload()` calls, no longer sets `error` or calls `onError`.
  [#1312](https://github.com/frappe/frappe-ui/pull/1312)

## 1.0.2

### Patch Changes

- Editor: the suggestion menus (@mention, /, #, :) can now be clicked inside a
  Dialog without closing it (fix).
  [#1288](https://github.com/frappe/frappe-ui/pull/1288)
- Editor: @mention results now list an exact name match first, then names that
  start with the typed text, then names with a word that starts with it (fix).
  [#1288](https://github.com/frappe/frappe-ui/pull/1288)
- MobileShell: in an installed iOS 26 app, the tab bar now reaches the bottom
  edge and clears the home indicator; `frappe-ui/style.css` now gives every
  installed app with a translucent status bar a page at least as tall as the
  screen, which is what restores the full-screen viewport (fix).
  [#1289](https://github.com/frappe/frappe-ui/pull/1289)
- Combobox, MultiSelect: search results now list exact matches first, then
  labels that start with the typed text, then labels with a word that starts
  with it (fix). [#1290](https://github.com/frappe/frappe-ui/pull/1290)
- Vite plugin: an app linked into a bench's `apps/` from another folder now
  builds and runs in dev; tools such as Pilot set `FRAPPE_BENCH_PATH` to the
  bench (fix). [#1283](https://github.com/frappe/frappe-ui/pull/1283)

## 1.0.1

### Patch Changes

- Charts: a category axis label that is shortened in the middle now keeps its
  ending, and no longer gets a second ellipsis at the end (fix).
  [#1279](https://github.com/frappe/frappe-ui/pull/1279)
- Checkbox: a checked or indeterminate checkbox now lightens on hover and press,
  and checkboxes no longer show a shadow on hover (fix).
  [#1186](https://github.com/frappe/frappe-ui/pull/1186)
- Editor: images and videos without a size get one only after the person's own
  edit, not when a document opens or a collaborator edits it, and one Ctrl+Z now
  undoes the person's edit (fix).
  [#1266](https://github.com/frappe/frappe-ui/pull/1266)
- PageHeaderMobile: the `#prefix` and `#suffix` slots now follow the text
  direction, so in right-to-left pages the back button sits on the right (fix).
  [#1230](https://github.com/frappe/frappe-ui/pull/1230)
- Progress: a bar without a `label` now has the accessible name "Progress"
  instead of its percentage, so screen readers do not read the value twice
  (fix). [#1113](https://github.com/frappe/frappe-ui/pull/1113)
- SidebarRailItem: a `subtle` item paints no fill behind an image, so a rounded
  logo shows no gray rim at its corners (fix).
  [#1272](https://github.com/frappe/frappe-ui/pull/1272)
- Editor: dragging a link or selected text out of a read-only editor now carries
  the browser's URL or text, as it does from plain HTML (fix).
  [#1104](https://github.com/frappe/frappe-ui/pull/1104)
- Realtime: updates keep arriving after a reconnect and on a new socket (fix).
  [#1105](https://github.com/frappe/frappe-ui/pull/1105)
- Editor: the mention, emoji, tag and slash-command menus stay next to the caret
  when the page or the editor's scroll container scrolls or the window resizes,
  and never show a position meant for an older list (fix).
  [#1161](https://github.com/frappe/frappe-ui/pull/1161)
