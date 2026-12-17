/**
 * Markdown-from-plaintext paste helper.
 *
 * Wraps `#utils/markdown` so the extension can stay declarative: detect whether
 * a pasted plaintext string looks like markdown and, if so, lazy-load `marked`
 * and render it to a ProseMirror {@link Slice}. Returns `null` when the text is
 * not markdown.
 */
import type { Schema, Slice } from '@tiptap/pm/model'
import { detectMarkdown, markdownToHTMLAsync } from '#utils/markdown'
import { parseHtmlToSlice } from './paste-html-utils'

export { detectMarkdown }

/**
 * If `text` looks like markdown, lazily render it to HTML and parse into a
 * slice against `schema`. Returns `null` when the text is plain (not markdown).
 */
export async function tryMarkdownSlice(
  text: string,
  schema: Schema,
): Promise<Slice | null> {
  if (!text || !detectMarkdown(text)) return null
  const html = await markdownToHTMLAsync(text)
  return parseHtmlToSlice(html, schema)
}
