/**
 * The saved form of a captioned image, so that readers outside the editor see
 * the caption as text:
 *
 *     <p><img data-caption="Orders"></p>
 *     <figure>
 *       <img data-caption="Orders"><br>
 *       <figcaption data-type="image-caption">Orders</figcaption>
 *     </figure>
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
    if (!target) {
      // An image that is still uploading has no `src`, and does not open again.
      result.querySelectorAll('img[src][data-caption]').forEach(addFigure)
    }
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
  caption.dataset.type = 'image-caption'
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
  return node.nodeType === 3 && !/[^ \t\r\n\f]/.test(node.textContent ?? '')
}

/**
 * Skips the parts of a saved figure that the image's `caption` already holds.
 * `data-type` marks a caption that the editor wrote. A figure from anywhere else
 * loads as an image with a paragraph below it.
 */
export const figureParseRules = [
  {
    tag: 'figure > figcaption[data-type="image-caption"]',
    priority: 60,
    ignore: true,
    getAttrs: (element: HTMLElement) =>
      repeatsImageCaption(element) ? null : false,
  },
  {
    tag: 'figure > br:has(+ figcaption[data-type="image-caption"])',
    priority: 60,
    ignore: true,
    getAttrs: (element: HTMLElement) =>
      repeatsImageCaption(element.nextElementSibling!) ? null : false,
  },
]

/** False when another tool changed the text, which must then stay visible. */
function repeatsImageCaption(caption: Element): boolean {
  const image = caption.parentElement!.querySelector('img[src]')
  // Browsers and sanitizers can rewrite spaces, such as to `&nbsp;`.
  const normalize = (text?: string | null) => text?.replace(/\s+/g, ' ').trim()
  return (
    normalize(image?.getAttribute('data-caption')) ===
    normalize(caption.textContent)
  )
}
