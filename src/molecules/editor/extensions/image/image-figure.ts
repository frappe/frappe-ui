/**
 * The saved form of a captioned image, so that readers outside the editor see
 * the caption as text:
 *
 *     <figure><img data-caption="Orders"><br><figcaption>Orders</figcaption></figure>
 *
 * The image node is inline and renders as a plain `<img data-caption>`. The
 * serializer here turns that into the figure when the editor's content is saved
 * or copied, and the parser helpers read it back.
 */
import { DOMSerializer, type Fragment, type Schema } from '@tiptap/pm/model'

class FigureSerializer extends DOMSerializer {
  serializeFragment(
    fragment: Fragment,
    options?: { document?: Document },
    target?: HTMLElement | DocumentFragment,
  ) {
    const result = super.serializeFragment(fragment, options, target)
    // Nested calls pass a target. Only the outermost call sees the paragraph.
    if (!target) result.querySelectorAll('img[data-caption]').forEach(addFigure)
    return result
  }
}

/** Makes `getHTML()` and copy write figures for this schema. */
export function installFigureSerializer(schema: Schema) {
  const { nodes, marks } = DOMSerializer.fromSchema(schema)
  // Where `DOMSerializer.fromSchema` keeps the serializer it returns.
  schema.cached.domSerializer = new FigureSerializer(nodes, marks)
}

const FIGURE_MARGIN: Record<string, string> = {
  left: '16px 0',
  center: '16px auto',
  right: '16px 0 16px auto',
}

/**
 * Puts `image` in a figure. HTML does not allow a figure inside a paragraph, so
 * the paragraph is split around it. Marks such as a link stay on the image:
 *
 *     <p>See <a><img></a> below</p>
 *     <p>See</p><figure><a><img></a>…</figure><p>below</p>
 */
function addFigure(image: Element) {
  // A gallery is a `div` with images only, where a figure is fine.
  const block = image.closest('p, h1, h2, h3, h4, h5, h6, div')
  let content = image
  while (content.parentElement && content.parentElement !== block) {
    const mark = content.parentElement
    const own = mark.cloneNode(false) as Element
    splitAround(content).forEach(removeIfEmpty)
    content.replaceWith(own)
    own.append(content)
    content = own
  }
  if (block && !block.matches('div')) {
    const [before, after] = splitAround(content)
    trimEdge(before, 'end')
    trimEdge(after, 'start')
    if (before.hasChildNodes()) dropHeadingId(after)
    removeIfEmpty(before)
    removeIfEmpty(after)
  }

  const align = image.getAttribute('data-align') ?? 'left'
  const figure = image.ownerDocument.createElement('figure')
  // Browsers and mail clients indent a figure by 40px by default.
  figure.style.margin = FIGURE_MARGIN[align] ?? FIGURE_MARGIN.left
  const caption = image.ownerDocument.createElement('figcaption')
  caption.textContent = image.getAttribute('data-caption')
  // The `<br>` keeps the caption on its own line in mail clients that drop
  // `<figure>`.
  const lineBreak = image.ownerDocument.createElement('br')
  content.replaceWith(figure)
  figure.append(content, lineBreak, caption)
}

/** Moves `child` out of its parent, and what follows it into a copy after it. */
function splitAround(child: Element): [before: Element, after: Element] {
  const before = child.parentElement!
  const after = before.cloneNode(false) as Element
  while (child.nextSibling) after.append(child.nextSibling)
  before.after(child, after)
  return [before, after]
}

function removeIfEmpty(element: Element) {
  if (!element.hasChildNodes()) element.remove()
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
 * figure. `null` when the caption belongs to more than one image, or when
 * dropping it would lose something: `caption` is a string, so a caption with a
 * link or bold text loads as a paragraph instead.
 */
function figureCaption(element: Element): Element | null {
  const figure = element.closest('figure')
  if (!figure || figure.querySelector('figure')) return null
  const media = figure.querySelectorAll('img, video, iframe, table, pre')
  const captions = figure.querySelectorAll('figcaption')
  if (media.length !== 1 || captions.length !== 1) return null
  const image = media[0]
  const caption = captions[0]
  if (!image.matches('img[src]') || caption.childElementCount > 0) return null
  const saved = image.getAttribute('data-caption')
  const matches = saved
    ? sameText(saved, caption.textContent ?? '')
    : !caption.hasAttribute('style')
  return matches ? caption : null
}

function sameText(a: string, b: string): boolean {
  const normalize = (text: string) => text.replace(/\s+/g, ' ').trim()
  return normalize(a) === normalize(b)
}

/**
 * Whether the schema's image node has a caption. An app can leave images out,
 * or use its own image node, and then a caption must stay visible text.
 */
export function imagesHoldCaptions(schema: Schema): boolean {
  return schema.nodes.image?.spec.attrs?.caption !== undefined
}

/** The text of the caption that belongs to `image`, or `null`. */
export function figureCaptionText(image: Element): string | null {
  return figureCaption(image)?.textContent?.trim() || null
}

/** Skips the parts of a figure that the image's `caption` already holds. */
export const figureParseRules = [
  {
    tag: 'figcaption',
    priority: 60,
    ignore: true,
    getAttrs: (element: HTMLElement) =>
      figureCaption(element) === element ? null : false,
  },
  {
    tag: 'figure > br',
    priority: 60,
    ignore: true,
    getAttrs: (element: HTMLElement) => {
      const caption = figureCaption(element)
      return caption && caption === element.nextElementSibling ? null : false
    },
  },
]

/**
 * Moves the caption of every figure in `root` into its image's `data-caption`,
 * when the image can hold it. The `<figure>` stays, so that the parser still
 * sees a block, with only the image and its marks inside. Changes `root`.
 */
export function reduceFigures(root: HTMLElement) {
  root.querySelectorAll('figure').forEach((figure) => {
    const caption = figureCaption(figure)
    const image = figure.querySelector('img')
    if (!caption || !image) return
    if (!image.getAttribute('data-caption')) {
      image.setAttribute('data-caption', caption.textContent?.trim() ?? '')
    }
    if (caption.previousElementSibling?.matches('br')) {
      caption.previousElementSibling.remove()
    }
    caption.remove()
    // Indentation in the source, which a paste would keep as line breaks.
    let node: Element = image
    while (node !== figure) {
      node = node.parentElement!
      Array.from(node.childNodes).forEach((child) => {
        if (child instanceof Text && !child.data.trim()) child.remove()
      })
    }
  })
}

/**
 * A copy of `gallery` with its figures replaced by their images. A gallery holds
 * images only, and the parser would close it at a block such as a figure.
 */
export function withoutFigures(gallery: HTMLElement): HTMLElement {
  const copy = gallery.cloneNode(true) as HTMLElement
  reduceFigures(copy)
  copy.querySelectorAll('figure').forEach((figure) => {
    if (figure.querySelector('figcaption')) return
    figure.replaceWith(...Array.from(figure.childNodes))
  })
  return copy
}
