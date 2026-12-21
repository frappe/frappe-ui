/**
 * The saved form of a captioned image, so that readers outside the editor see
 * the caption as text:
 *
 *     <p><img data-caption="Orders"></p>
 *     <figure><img data-caption="Orders"><br><figcaption>Orders</figcaption></figure>
 *
 * Only an image alone in its paragraph is saved this way. HTML does not allow a
 * figure inside a paragraph, so any other image would have to split the text
 * around it, and the post would look different when it is opened again. Those
 * images, and images in a gallery, are saved as a plain `<img data-caption>`.
 *
 * The image node itself always renders the plain `<img>`. The serializer here
 * adds the figure when the editor's content is saved or copied.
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

/** Replaces the paragraph of `image` with a figure, if it holds nothing else. */
function addFigure(image: Element) {
  // Marks such as a link stay around the image, inside the figure.
  let content = image
  while (!content.parentElement?.matches('p')) {
    if (!content.parentElement || !isOnlyContent(content)) return
    content = content.parentElement
  }
  const paragraph = content.parentElement
  // A figure cannot keep what a paragraph's attributes say, such as its
  // alignment.
  if (!isOnlyContent(content) || paragraph.attributes.length > 0) return

  const align = image.getAttribute('data-align') ?? 'left'
  const figure = image.ownerDocument.createElement('figure')
  // Browsers and mail clients indent a figure by 40px by default.
  figure.style.margin = FIGURE_MARGIN[align] ?? FIGURE_MARGIN.left
  const caption = image.ownerDocument.createElement('figcaption')
  caption.textContent = image.getAttribute('data-caption')
  // The `<br>` keeps the caption on its own line in mail clients that drop
  // `<figure>`.
  figure.append(content, image.ownerDocument.createElement('br'), caption)
  paragraph.replaceWith(figure)
}

/** Whether `element` has no siblings but spaces, which the parser drops. */
function isOnlyContent(element: Element): boolean {
  return Array.from(element.parentElement!.childNodes).every(
    (child) => child === element || isBlankText(child),
  )
}

function isBlankText(node: ChildNode): boolean {
  return node instanceof Text && !/[^ \t\r\n\f]/.test(node.data)
}

/**
 * Skips the parts of a saved figure that the image's `caption` already holds.
 * A figure without `data-caption` comes from somewhere else, and loads as an
 * image with a paragraph below it.
 */
export const figureParseRules = [
  {
    tag: 'figcaption',
    priority: 60,
    ignore: true,
    getAttrs: (element: HTMLElement) =>
      isSavedCaption(element) ? null : false,
  },
  {
    tag: 'figure > br',
    priority: 60,
    ignore: true,
    getAttrs: (element: HTMLElement) =>
      isSavedCaption(element.nextElementSibling) ? null : false,
  },
]

function isSavedCaption(element: Element | null): boolean {
  const figure = element?.closest('figure')
  const parts = figure && imageAndCaption(figure)
  if (!parts || parts.caption !== element) return false
  const saved = parts.image.getAttribute('data-caption')
  return !!saved && sameText(saved, element.textContent ?? '')
}

/**
 * The image and plain-text caption of `figure`, or `null` when it holds more.
 * An image's `caption` is a string, so it cannot hold a link or bold text.
 */
function imageAndCaption(
  figure: Element,
): { image: Element; caption: Element } | null {
  const media = figure.querySelectorAll('img, video, iframe, table, pre')
  const captions = figure.querySelectorAll('figcaption')
  if (media.length !== 1 || captions.length !== 1) return null
  const image = media[0]
  const caption = captions[0]
  if (figure.querySelector('figure') || !image.matches('img[src]')) return null
  return caption.childElementCount === 0 ? { image, caption } : null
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

/**
 * Prepares pasted HTML: moves the caption of every figure in `root` into its
 * image's `data-caption`, when the image can hold it. The `<figure>` stays, so
 * that the parser still sees a block, with only the image and its marks inside.
 */
export function reduceFigures(root: HTMLElement) {
  root.querySelectorAll('figure').forEach((figure) => {
    const parts = imageAndCaption(figure)
    if (!parts) return
    const { image, caption } = parts
    if (!image.getAttribute('data-caption') && !caption.hasAttribute('style')) {
      image.setAttribute('data-caption', caption.textContent?.trim() ?? '')
    }
    if (!isSavedCaption(caption)) return
    if (caption.previousElementSibling?.matches('br')) {
      caption.previousElementSibling.remove()
    }
    caption.remove()
    // Indentation in the source, which a paste would keep as line breaks.
    let node = image
    while (node !== figure) {
      node = node.parentElement!
      Array.from(node.childNodes)
        .filter(isBlankText)
        .forEach((c) => c.remove())
    }
  })
}
