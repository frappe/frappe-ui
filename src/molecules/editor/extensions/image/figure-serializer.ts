import { DOMSerializer, type Schema } from '@tiptap/pm/model'

/**
 * Writes captioned images as block figures. The image node is inline, so its
 * `<figure>` renders inside a paragraph, where HTML does not allow one. This
 * lifts each figure out and splits the paragraph around it:
 *
 *     <p>See <figure>…</figure> below</p>
 *     <p>See</p><figure>…</figure><p>below</p>
 */
class FigureSerializer extends DOMSerializer {
  serializeFragment(
    ...args: Parameters<DOMSerializer['serializeFragment']>
  ): ReturnType<DOMSerializer['serializeFragment']> {
    const result = super.serializeFragment(...args)
    // Nested calls pass a target. Only the outermost call sees the paragraph.
    if (!args[2]) result.querySelectorAll('figure').forEach(liftFigure)
    return result
  }
}

/** Makes `getHTML()` and copy write figures as blocks for this schema. */
export function useFigureSerializer(schema: Schema) {
  const { nodes, marks } = DOMSerializer.fromSchema(schema)
  // Where `DOMSerializer.fromSchema` keeps the serializer it returns.
  schema.cached.domSerializer = new FigureSerializer(nodes, marks)
}

function liftFigure(figure: Element) {
  const block = figure.closest('p, h1, h2, h3, h4, h5, h6')
  if (!block) return

  // Move up one level at a time. A wrapper such as a link is split too, and
  // stays around the figure.
  let lifted = figure
  while (block.contains(lifted)) {
    const parent = lifted.parentElement!
    const after = parent.cloneNode(false) as Element
    after.removeAttribute('id')
    while (lifted.nextSibling) after.append(lifted.nextSibling)

    let middle = lifted
    if (parent !== block) {
      middle = parent.cloneNode(false) as Element
      middle.append(lifted)
    }
    parent.after(middle, after)
    trimEdge(parent, 'end')
    trimEdge(after, 'start')
    for (const part of [parent, after]) {
      if (!part.hasChildNodes()) part.remove()
    }
    lifted = middle
  }
}

/** Drops the whitespace a parser ignores at the edge of a block. */
function trimEdge(element: Element, edge: 'start' | 'end') {
  const child = edge === 'start' ? 'firstChild' : 'lastChild'
  const spaces = edge === 'start' ? /^[ \t\r\n\f]+/ : /[ \t\r\n\f]+$/
  let node = element[child]
  while (node && !(node instanceof Text)) node = node[child]
  if (!node) return
  node.data = node.data.replace(spaces, '')
  if (node.data) return

  // Nothing but whitespace: drop it with the marks around it, and look again.
  let empty: ChildNode = node
  while (
    empty.parentElement !== element &&
    !empty.nextSibling &&
    !empty.previousSibling
  ) {
    empty = empty.parentElement!
  }
  empty.remove()
  trimEdge(element, edge)
}
