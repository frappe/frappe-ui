# DatePicker

Three input fields that open a calendar: `DatePicker` picks a date,
`DateTimePicker` picks a date and a time, and `DateRangePicker` picks a start
and an end date. To pick only a time, use [TimePicker](./timepicker).

<ComponentPlayground name="DatePicker" />

## Examples

### Booking forms {#date-picker}

`DatePicker` with `min` and `max` for flights and birthdays,
`isDateUnavailable` to block weekends and full days, `#actions` for shortcuts
such as "Tomorrow", and `#trigger` for an "Add due date" button on a task.

<ComponentPreview name="DatePicker-Examples" />

### Scheduling a meeting {#datetime-picker}

`DateTimePicker` for a meeting that cannot be in the past, a maintenance window
with a `min` and a `max`, and `#actions` shortcuts that set a date and time.

<ComponentPreview name="DatePicker-DateTime" />

### Time off, stays and reports {#date-range-picker}

`DateRangePicker` with shortcuts in `#actions`, `dual-pane` for hotel stays,
`week-start="monday"` and `isDateUnavailable` for a weekday sprint, and a
`#trigger` that splits the range into "Depart" and "Return" fields over one
calendar.

<ComponentPreview name="DatePicker-Range" />

## Behavior

### Values

| Picker            | `v-model`                                 |
| ----------------- | ----------------------------------------- |
| `DatePicker`      | `'YYYY-MM-DD'`                            |
| `DateTimePicker`  | `'YYYY-MM-DD HH:mm:ss'`                   |
| `DateRangePicker` | `[from, to]` as `'YYYY-MM-DD'`, or `[]`   |

`format` changes only the text shown in the input, not the value. Type a range
with `DateRangeValue`, exported from `frappe-ui`.

### First day of the week

`DatePicker` and `DateRangePicker` start the week on Sunday by default. Set
`week-start` to a lowercase weekday name from `sunday` through `saturday`.
The calendar starts each row on that day. Home and End move to the first and
last selectable dates of the current week.

```vue
<DatePicker v-model="date" week-start="monday" />
<DateRangePicker v-model="range" week-start="monday" />
```

### Limits

`min` and `max` take `'YYYY-MM-DD'`. `DateTimePicker` also takes
`'YYYY-MM-DD HH:mm:ss'`. `isDateUnavailable` receives each date as a Dayjs
object and returns `true` to block it. It works together with `min` and
`max`.

### Typing a date

People can type a date into the input by default. Set `:typeable="false"` to
allow picking from the calendar only. On `DateTimePicker`, `typeable` covers
both the date and the time inputs.

With a `format`, typed numbers read in that format's day-month-year order.
Under `DD-MM-YYYY`, `3-11-2026`, `3/11/26` and `03.11.2026` all mean
3 November 2026. A `DateTimePicker` also takes the date without its seconds or
without a time, and a 12-hour time in either AM/PM case. ISO text (`2026-11-03`) and text with a month name
(`Nov 3, 2026`) read as they do with no `format`. A focus and blur with no edit
leaves the value as it is.

### Typing a phrase

All three pickers also parse typed phrases like `tomorrow` or `may 4`. The phrase commits on Enter or blur. A strict `format` match wins over the parser. Set `:natural-language="false"` to opt out.

<ComponentPreview name="DatePicker-NaturalLanguage" />

Single dates (`DatePicker`, `DateTimePicker`):

| Phrase | Result |
| --- | --- |
| `today`, `now`, `tomorrow`, `tmrw`, `yesterday` | That day |
| `monday` … `sunday` | Next occurrence after today |
| `next friday`, `last monday` | That weekday in that direction |
| `next week`, `last month`, `next year` | Today shifted by one unit |
| `in 3 days`, `2 weeks ago` | Relative offset from today |
| `+5d`, `-2w`, `+1m`, `+1y` | Signed shorthand offset |
| `15th` | That day in the current month |
| `may 4`, `4 may`, `may 4 2025` | Month and day; current year unless given |

Ranges (`DateRangePicker`):

| Phrase | Result |
| --- | --- |
| `today`, `tomorrow`, `yesterday` | A single-day range |
| `this week`, `last month`, `next quarter` | The whole unit. `next week` is a full week here, one day in `DatePicker` |
| `last 7 days`, `next 2 weeks` | A window that starts or ends today |
| `since may 4` | From that date to today |
| `may 4 to may 26` | Two phrases joined by `to` or a dash |

### Clearing

`clearable` is `true` by default, and an empty input clears the value. On
`DatePicker` and `DateTimePicker`, `:clearable="false"` fills an empty input
with today's date (and the current time) instead. `DateRangePicker` does not
read `clearable`: emptying its input always clears the range.

### Closing

The popover closes after a date is picked. Set `keep-open` to keep it open.
`DateTimePicker` stays open after a date click, because the time is still
missing, and moves focus to the time input.

### On a phone

Below 640px wide, `DatePicker` opens its calendar in a bottom sheet instead of
a popover. The sheet's title is the `label`. The month fills the sheet, with
large tap targets, and a footer holds Clear and Today. The input does not open
the keyboard, so typed dates and phrases work only on wider screens.
`#actions` shows as a row of buttons above the month. `DateTimePicker` and
`DateRangePicker` keep the popover on phones for now.

### Label, description and error

`label` renders above the field and `description` below it. `error` renders
below the field and hides `description`. It takes a string, an array of strings
(one line each), or an `Error`, the same values as
[ErrorMessage](./errormessage). An empty string or an empty array means no
error. `required` adds a red asterisk to the label and sets `required` on the
`<input>`.

The pickers have no `#label` or `#description` slot. A `#trigger` slot
replaces the input, and the label, description and error go with it.

### Slots

`#trigger`, `#prefix` and `#suffix` receive
`{ open, disabled, setOpen, close, displayLabel, inputValue }`. `close()` is
the same as `setOpen(false)`.

`#actions` renders a column of shortcuts beside the calendar. It receives
`open`, `disabled`, `setOpen`, `close` and `clear`, plus:

| Picker            | Extra `#actions` props                          |
| ----------------- | ----------------------------------------------- |
| `DatePicker`      | `selected`, `setDate`                           |
| `DateTimePicker`  | `selected`, `time`, `setDate`                   |
| `DateRangePicker` | `fromDate`, `toDate`, `setDate`, `setRange`     |

## Accessibility

The input has `role="combobox"`, `aria-haspopup="dialog"` and
`aria-expanded`, so a screen reader announces that the field opens a panel and
whether the panel is open.

<!-- @include: ./DatePicker.api.md -->
