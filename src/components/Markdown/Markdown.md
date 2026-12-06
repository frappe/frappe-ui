# Markdown

Renders Markdown as formatted text, such as a chat answer or a description an
app gets from a server. The HTML is sanitized before it renders.

## Examples

### Chat answer with links

An answer with a table and links. A listener on the component handles clicks on
the links, so the app can open them with its router.

<ComponentPreview name="Markdown-ChatAnswer" />

### Text from a server

Line breaks stay as they are, and the `<script>` and the `onerror` handler in
this text are removed.

<ComponentPreview name="Markdown-UntrustedText" />

## Behavior

### Markdown

`text` takes GitHub-flavored Markdown, so tables, task lists and strikethrough
work. A single line break becomes `<br>`, as in a chat message.

### Sanitizing

The HTML is sanitized with DOMPurify before it renders. Scripts, event handlers
such as `onerror`, and `javascript:` links are removed. Links, images and tables
are kept.

### Styles

The text uses the same `prose-v3` styles as the editor, with spacing between
paragraphs. To change the size, set `--prose-font-size` on the component, for
example `class="[--prose-font-size:14px]"`.

### Links and other events

The component renders one `<div>`, and native events reach its listeners. A
`@click` listener gets every click inside the text. Use `event.target` to find
the link, and call `event.preventDefault()` to open it some other way.

### Loading

The Markdown parser loads the first time a `Markdown` component renders. Until
then, the component is empty for a moment. Apps that never use the component do
not load the parser.

<!-- @include: ./Markdown.api.md -->
