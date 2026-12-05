# `frappe-ui`

feat(TextInput): add `align` prop for text alignment

Add a new `align` prop to TextInput that accepts `'start' | 'center' | 'end'` values to control text alignment in the input element. This provides a stable, documented API for alignment, replacing fragile CSS selector workarounds using `&(&_input):text-end`.
