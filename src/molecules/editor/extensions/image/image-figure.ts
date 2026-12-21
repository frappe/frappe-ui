/**
 * The saved form of a captioned image:
 *
 *     <figure><img data-caption="Orders"><br><figcaption>Orders</figcaption></figure>
 *
 * `image-extension.ts` renders it. This file handles what follows from the
 * image node being inline while a figure is a block: the serializer lifts
 * figures out of paragraphs, and the parser helpers read them back.
 */
import { DOMSerializer, type Fragment, type Schema } from '@tiptap/pm/model'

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
    fragment: Fragment,
    options?: { document?: Document },
    target?: HTMLElement | DocumentFragment,
  ) {
    const result = super.serializeFragment(fragment, options, target)
    // Nested calls pass a target. Only the outermost call sees the paragraph.
    if (!target) result.querySelectorAll('figure').forEach(liftFigure)
    return result
  }
}

/** Makes `getHTML()` and copy write figures as blocks for this schema. */
export function installFigureSerializer(schema: Schema) {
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
    while (lifted.nextSibling) after.append(lifted.nextSibling)

    let middle = lifted
    if (parent !== block) {
      middle = parent.cloneNode(false) as Element
      middle.append(lifted)
    }
    parent.after(middle, after)
    trimEdge(parent, 'end')
    trimEdge(after, 'start')
    if (!after.hasChildNodes()) after.remove()
    if (!parent.hasChildNodes()) parent.remove()
    else dropHeadingId(after)
    lifted = middle
  }
}

/** Two halves of a split heading cannot share its anchor. */
function dropHeadingId(half: Element) {
  half.removeAttribute('id')
  half.removeAttribute('data-toc-id')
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

/**
 * The `<figcaption>` that an image's `caption` holds, for any element in its
 * figure. `null` when the figure has more to caption than one image, or when
 * the caption is formatted: `caption` is a string and would lose a link or bold
 * text, so that caption loads as a paragraph instead.
 */
export function figureCaption(element: Element): Element | null {
  const figure = element.closest('figure')
  if (!figure) return null
  const media = figure.querySelectorAll('img, video, iframe, table, pre')
  const captions = figure.querySelectorAll('figcaption')
  if (media.length !== 1 || captions.length !== 1) return null
  const image = media[0]
  const caption = captions[0]
  if (!image.matches('img[src]')) return null
  // Written by the editor: `data-caption` holds the same text.
  if (image.getAttribute('data-caption')) return caption
  const formatted =
    caption.childElementCount > 0 || caption.hasAttribute('style')
  return formatted ? null : caption
}

/**
 * A copy of `gallery` with its figures reduced to their images. A gallery holds
 * images only, and the parser would close it at a block such as a figure.
 */
export function withoutFigures(gallery: HTMLElement): HTMLElement {
  const copy = gallery.cloneNode(true) as HTMLElement
  copy.querySelectorAll('figure').forEach((figure) => {
    const caption = figureCaption(figure)
    const image = figure.querySelector('img')
    if (!caption || !image) return
    if (!image.getAttribute('data-caption')) {
      image.setAttribute('data-caption', caption.textContent?.trim() ?? '')
    }
    caption.remove()
    figure.querySelectorAll('br').forEach((br) => br.remove())
    figure.replaceWith(...Array.from(figure.childNodes))
  })
  return copy
}
