/**
 * @vitest-environment jsdom
 *
 * Caption vs. alt text on the image node.
 *
 * The visible caption lives in `data-caption`; `alt` is the screen-reader
 * description only. The two used to share `alt`, which made every legacy image
 * whose `alt` held an upload filename render that filename as a caption.
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { Editor, Node } from '@tiptap/core'
import { parseHtmlToSlice } from '../content-paste/paste-html-utils'

let CommentKit: any

beforeEach(async () => {
  ;({ CommentKit } = await import('../../kits'))
})

function nodeAttrs(
  editor: Editor,
  typeName: string,
): Record<string, any> | null {
  let attrs: Record<string, any> | null = null
  editor.state.doc.descendants((node) => {
    if (node.type.name === typeName && !attrs) attrs = node.attrs
    return true
  })
  return attrs
}

function imageAttrs(editor: Editor): Record<string, any> | null {
  return nodeAttrs(editor, 'image')
}

function withEditor(html: string, run: (editor: Editor) => void): void {
  const editor = new Editor({ extensions: [CommentKit], content: html })
  try {
    run(editor)
  } finally {
    editor.destroy()
  }
}

describe('image caption attribute', () => {
  it('round-trips a caption through parseHTML and renderHTML', () => {
    withEditor(
      '<p><img src="/files/cat.png" data-caption="Our office cat"></p>',
      (editor) => {
        expect(imageAttrs(editor)?.caption).toBe('Our office cat')

        const html = editor.getHTML()
        expect(html).toContain('data-caption="Our office cat"')

        // Reload the serialized HTML: the caption must survive a second pass.
        withEditor(html, (reloaded) => {
          expect(imageAttrs(reloaded)?.caption).toBe('Our office cat')
        })
      },
    )
  })

  it('does NOT promote a legacy alt to a caption', () => {
    // The shape of real imported content: an upload filename parked in `alt`.
    withEditor(
      '<p><img src="/files/shot.png" alt="Screenshot 2020-05-09 11.04.00"></p>',
      (editor) => {
        const attrs = imageAttrs(editor)
        expect(attrs?.caption).toBeNull()
        expect(attrs?.alt).toBe('Screenshot 2020-05-09 11.04.00')

        const html = editor.getHTML()
        expect(html).toContain('alt="Screenshot 2020-05-09 11.04.00"')
        expect(html).not.toContain('data-caption')
      },
    )
  })

  it('treats an empty data-caption as no caption, without falling back to alt', () => {
    withEditor(
      '<p><img src="/files/shot.png" alt=":slight_smile:" data-caption=""></p>',
      (editor) => {
        const attrs = imageAttrs(editor)
        expect(attrs?.caption).toBeNull()
        expect(attrs?.alt).toBe(':slight_smile:')
      },
    )
  })

  it('keeps a caption and an alt description apart on the same image', () => {
    withEditor(
      '<p><img src="/files/chart.png" alt="Bar chart of weekly signups" data-caption="Signups are up"></p>',
      (editor) => {
        const attrs = imageAttrs(editor)
        expect(attrs?.caption).toBe('Signups are up')
        expect(attrs?.alt).toBe('Bar chart of weekly signups')

        const html = editor.getHTML()
        expect(html).toContain('data-caption="Signups are up"')
        expect(html).toContain('alt="Bar chart of weekly signups"')
      },
    )
  })

  it('sets caption and alt independently, neither overwriting the other', () => {
    withEditor('<p><img src="/files/chart.png"></p>', (editor) => {
      const update = (attrs: Record<string, unknown>) => {
        editor.commands.setNodeSelection(1)
        editor.commands.updateAttributes('image', attrs)
      }

      update({ caption: 'A caption' })
      expect(imageAttrs(editor)?.caption).toBe('A caption')
      expect(imageAttrs(editor)?.alt).toBeNull()

      update({ alt: 'A description' })
      expect(imageAttrs(editor)?.alt).toBe('A description')
      expect(imageAttrs(editor)?.caption).toBe('A caption')

      // Clearing one leaves the other in place.
      update({ caption: null })
      expect(imageAttrs(editor)?.caption).toBeNull()
      expect(imageAttrs(editor)?.alt).toBe('A description')
    })
  })

  it('carries a caption through the setImage command', () => {
    withEditor('<p></p>', (editor) => {
      editor.commands.setImage({
        src: '/files/dog.png',
        caption: 'Good dog',
        alt: 'A dog wearing sunglasses',
      })
      const attrs = imageAttrs(editor)
      expect(attrs?.caption).toBe('Good dog')
      expect(attrs?.alt).toBe('A dog wearing sunglasses')
    })
  })

  it('still parses the plain img attributes it always did', () => {
    withEditor(
      '<p><img src="/files/x.png" width="320" height="180" title="a title" data-align="right"></p>',
      (editor) => {
        const attrs = imageAttrs(editor)
        expect(attrs?.src).toBe('/files/x.png')
        expect(attrs?.width).toBe(320)
        expect(attrs?.height).toBe(180)
        expect(attrs?.title).toBe('a title')
        expect(attrs?.align).toBe('right')
      },
    )
  })
})

/** The saved HTML with the image reduced to its `src`, to show the structure. */
function structure(html: string): string {
  return html
    .replace(/<img src="([^"]*)"[^>]*>/g, '<img $1>')
    .replace(/<figure style="[^"]*">/g, '<figure>')
    .replace(/ (rel|target|class|data-columns|style)="[^"]*"/g, '')
}

const FIGURE =
  '<figure><img /a.png><br><figcaption>Orders</figcaption></figure>'
const LINKED_FIGURE = FIGURE.replace(
  '<img /a.png>',
  '<a href="https://x.io"><img /a.png></a>',
)
const IMAGE = '<img src="/a.png" data-caption="Orders">'

describe('image caption in the HTML output', () => {
  it('saves a captioned image as a figure, with the caption escaped', () => {
    withEditor(
      '<p><img src="/files/cat.png" data-caption="Step <1> & done"></p>',
      (editor) => {
        expect(editor.getHTML()).toBe(
          '<figure style="margin: 16px 0px;">' +
            '<img src="/files/cat.png" data-caption="Step <1> &amp; done" loading="false" data-align="left">' +
            '<br><figcaption>Step &lt;1&gt; &amp; done</figcaption></figure>',
        )
      },
    )
  })

  // HTML does not allow a figure inside a paragraph, so the text around the
  // image becomes separate paragraphs. Each case also loads back unchanged.
  it.each([
    ['alone', `<p>${IMAGE}</p>`, FIGURE],
    [
      'inside a sentence',
      `<p>See ${IMAGE} for <strong>numbers</strong>.</p>`,
      `<p>See</p>${FIGURE}<p>for <strong>numbers</strong>.</p>`,
    ],
    [
      'after bold text',
      `<p><strong>See </strong><em> </em>${IMAGE}</p>`,
      `<p><strong>See</strong></p>${FIGURE}`,
    ],
    ['twice in a paragraph', `<p>${IMAGE}${IMAGE}</p>`, FIGURE + FIGURE],
    [
      'inside a link',
      `<p>See <a href="https://x.io">the ${IMAGE} chart</a></p>`,
      `<p>See <a href="https://x.io">the</a></p>${LINKED_FIGURE}<p><a href="https://x.io">chart</a></p>`,
    ],
    [
      'in bold text',
      `<p><strong>See ${IMAGE}</strong></p>`,
      `<p><strong>See</strong></p>${FIGURE.replace('<img /a.png>', '<strong><img /a.png></strong>')}`,
    ],
    [
      'in a list',
      `<ul><li><p>One ${IMAGE}</p></li></ul>`,
      `<ul><li><p>One</p>${FIGURE}</li></ul><p></p>`,
    ],
    [
      'in a quote',
      `<blockquote><p>${IMAGE}</p></blockquote>`,
      `<blockquote>${FIGURE}</blockquote><p></p>`,
    ],
    [
      'in a gallery',
      `<div data-type="image-group">${IMAGE}<img src="/b.png">${IMAGE}</div>`,
      `<div data-type="image-group">${FIGURE}<img /b.png>${FIGURE}</div><p></p>`,
    ],
  ])('writes valid HTML for a captioned image %s', (_, html, expected) => {
    withEditor(html, (editor) => {
      const saved = editor.getHTML()
      expect(structure(saved)).toBe(expected)
      withEditor(saved, (reloaded) => {
        expect(reloaded.getHTML()).toBe(saved)
        expect(imageAttrs(reloaded)?.caption).toBe('Orders')
      })
    })
  })

  it('reads its own output back as the same image, with no stray text', () => {
    withEditor(
      '<p>Before</p><p><img src="/files/cat.png" alt="A cat" title="Cat" width="320" height="200" data-align="right" data-float="left" data-caption="Our cat"></p><p>after</p>',
      (editor) => {
        withEditor(editor.getHTML(), (reloaded) => {
          expect(reloaded.getJSON()).toEqual(editor.getJSON())
          expect(imageAttrs(reloaded)).toMatchObject({
            caption: 'Our cat',
            src: '/files/cat.png',
            alt: 'A cat',
            title: 'Cat',
            width: 320,
            height: 200,
            align: 'right',
            float: 'left',
          })
        })
      },
    )
  })

  it('keeps the anchor of a heading that a figure splits', () => {
    const heading = (html: string) => `<h2 id="chart">${html}</h2>`
    withEditor(heading(`${IMAGE}Sales`), (editor) => {
      expect(editor.getHTML()).toMatch(/<\/figure><h2 id="chart"[^>]*>Sales/)
    })
    withEditor(heading(`Sales ${IMAGE} by month`), (editor) => {
      const saved = editor.getHTML()
      expect(saved).toMatch(/^<h2 id="chart"[^>]*>Sales<\/h2><figure/)
      expect(saved).toContain('<h2>by month</h2>')
    })
  })

  it('leaves an image without a caption as a plain img in its paragraph', () => {
    withEditor('<p>See <img src="/a.png"> ok</p>', (editor) => {
      expect(structure(editor.getHTML())).toBe('<p>See <img /a.png> ok</p>')
    })
  })

  it('copies and pastes a captioned image as one image', () => {
    withEditor(`<p>Hi</p><p>${IMAGE}</p>`, (editor) => {
      editor.commands.setNodeSelection(5)
      const { dom } = editor.view.serializeForClipboard(
        editor.state.selection.content(),
      )
      withEditor('<p></p>', (target) => {
        target.view.pasteHTML(
          dom.innerHTML,
          new Event('paste') as ClipboardEvent,
        )
        // A paste makes the image URL absolute.
        const pasted = target.getHTML().replace(location.origin, '')
        expect(structure(pasted)).toContain(FIGURE)
        expect(target.state.doc.textContent).toBe('')
      })
    })
  })
})

describe('figures from other tools', () => {
  it('pastes an indented figure as one image, with no line breaks', () => {
    withEditor('<p></p>', (editor) => {
      const slice = parseHtmlToSlice(
        `<figure>
          <a href="https://x.io">
            <img src="/a.png">
          </a>
          <figcaption>Orders</figcaption>
        </figure>`,
        editor.schema,
      )
      editor.view.dispatch(editor.state.tr.replaceSelection(slice))
      expect(structure(editor.getHTML())).toBe(LINKED_FIGURE)
    })
  })

  it('reads the caption of a figure, and keeps a link around its image', () => {
    withEditor(
      '<p>Intro</p><figure><a href="https://x.io"><img src="/a.png"></a><figcaption> Orders </figcaption></figure><p>End</p>',
      (editor) => {
        expect(imageAttrs(editor)?.caption).toBe('Orders')
        expect(structure(editor.getHTML())).toBe(
          `<p>Intro</p>${LINKED_FIGURE}<p>End</p>`,
        )
      },
    )
  })

  it.each([
    ['no images', []],
    [
      'its own image node without captions',
      [
        Node.create({
          name: 'image',
          group: 'inline',
          inline: true,
          addAttributes: () => ({ src: {} }),
          parseHTML: () => [{ tag: 'img[src]' }],
          renderHTML: ({ HTMLAttributes }) => ['img', HTMLAttributes],
        }),
      ],
    ],
  ])('keeps a caption as text in an editor with %s', (_, extensions) => {
    const editor = new Editor({
      extensions: [CommentKit.configure({ image: false }), ...extensions],
    })
    const figure =
      '<figure><img src="/a.png"><figcaption>Orders</figcaption></figure>'
    const slice = parseHtmlToSlice(figure, editor.schema)
    expect(slice.content.textBetween(0, slice.content.size)).toBe('Orders')
    editor.commands.setContent(figure)
    expect(editor.state.doc.textContent).toBe('Orders')
    editor.commands.setContent(`<div data-type="image-group">${figure}</div>`)
    expect(editor.state.doc.textContent).toBe('Orders')
    editor.destroy()
  })

  it('reads captioned images in a gallery without data-caption', () => {
    withEditor(
      '<div data-type="image-group"><img src="/b.png"><figure><img src="/a.png"><br><figcaption>Orders</figcaption></figure></div>',
      (editor) => {
        expect(structure(editor.getHTML())).toBe(
          `<div data-type="image-group"><img /b.png>${FIGURE}</div><p></p>`,
        )
      },
    )
  })

  it.each([
    [
      'two images',
      '<figure><img src="/a.png"><img src="/b.png"><figcaption>Both</figcaption></figure>',
      '<p><img /a.png><img /b.png></p><p>Both</p>',
    ],
    [
      'another figure inside',
      '<figure><figure><img src="/a.png"></figure><figcaption>Outer</figcaption></figure>',
      '<p><img /a.png></p><p>Outer</p>',
    ],
    [
      'a formatted caption',
      '<figure><img src="/a.png"><figcaption>By <a href="https://x.io">Ann</a></figcaption></figure>',
      '<p><img /a.png></p><p>By <a href="https://x.io">Ann</a></p>',
    ],
    [
      'a caption that differs from data-caption',
      '<figure><img src="/a.png" data-caption="Orders"><figcaption>Different</figcaption></figure>',
      `${FIGURE}<p>Different</p>`,
    ],
    [
      'a formatted caption that differs from data-caption',
      '<figure><img src="/a.png" data-caption="Orders"><figcaption>New <strong>text</strong></figcaption></figure>',
      `${FIGURE}<p>New <strong>text</strong></p>`,
    ],
    [
      'a styled caption',
      '<figure><img src="/a.png"><figcaption style="font-weight: bold">Ann</figcaption></figure>',
      '<p><img /a.png></p><p><strong>Ann</strong></p>',
    ],
    [
      'no caption',
      '<figure><img src="/a.png"></figure>',
      '<p><img /a.png></p>',
    ],
  ])('keeps everything in a figure with %s', (_, html, expected) => {
    withEditor(html, (editor) => {
      expect(structure(editor.getHTML())).toBe(expected)
    })
  })
})

describe('video caption attribute', () => {
  it('round-trips a caption and keeps alt separate', () => {
    withEditor(
      '<p><video src="/files/clip.mp4" alt="A short clip" data-caption="Release demo"></video></p>',
      (editor) => {
        const attrs = nodeAttrs(editor, 'video')
        expect(attrs?.caption).toBe('Release demo')
        expect(attrs?.alt).toBe('A short clip')
        expect(editor.getHTML()).toContain('data-caption="Release demo"')
      },
    )
  })
})
