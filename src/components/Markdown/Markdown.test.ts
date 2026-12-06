/**
 * @vitest-environment jsdom
 */

import { describe, expect, it, vi } from 'vitest'
import { createApp, h, nextTick, ref } from 'vue'
import Markdown from './Markdown.vue'

// `marked` loads through a dynamic import, so the HTML lands a tick after mount.
async function rendered() {
  await vi.dynamicImportSettled()
  await nextTick()
}

async function renderMarkdown(props: Record<string, unknown>) {
  const host = document.createElement('div')
  const app = createApp(Markdown, props)
  app.mount(host)
  await rendered()
  return {
    root: host.firstElementChild as HTMLElement,
    unmount: () => app.unmount(),
  }
}

describe('Markdown', () => {
  it('renders GitHub-flavored Markdown with line breaks in prose styles', async () => {
    const { root, unmount } = await renderMarkdown({
      text: '**Deals**\nin review\n\n| Deal | Stage |\n| --- | --- |\n| Acme | Won |',
    })

    expect(root.classList).toContain('prose-v3')
    expect(root.innerHTML).toContain('<strong>Deals</strong><br>in review')
    expect(root.querySelector('td')?.textContent).toBe('Acme')

    unmount()
  })

  it('keeps links but strips scripts, event handlers and javascript: URLs', async () => {
    const { root, unmount } = await renderMarkdown({
      text: '[docs](https://frappe.io) [bad](javascript:alert(1))\n\n<script>alert(1)</script><img src=x onerror="alert(2)">',
    })

    expect(root.querySelector('a')?.getAttribute('href')).toBe(
      'https://frappe.io',
    )
    expect(root.innerHTML).not.toContain('javascript:')
    expect(root.innerHTML).not.toContain('<script')
    expect(root.innerHTML).not.toContain('onerror')
    expect(root.querySelector('img')).not.toBeNull()

    unmount()
  })

  it('lets a click on a link reach the listener on the component', async () => {
    const onClick = vi.fn((event: MouseEvent) => event.preventDefault())
    const { root, unmount } = await renderMarkdown({
      text: 'See [the deal](/crm/deals/CRM-DEAL-2026-00001)',
      onClick,
    })

    root.querySelector('a')!.click()

    expect(onClick).toHaveBeenCalledOnce()
    const link = onClick.mock.calls[0][0].target as HTMLAnchorElement
    expect(link.getAttribute('href')).toBe('/crm/deals/CRM-DEAL-2026-00001')

    unmount()
  })

  it('renders again when the text changes', async () => {
    const text = ref('first')
    const host = document.createElement('div')
    const app = createApp({ render: () => h(Markdown, { text: text.value }) })
    app.mount(host)
    await rendered()

    text.value = '**second**'
    await nextTick()
    await rendered()

    expect(host.innerHTML).toContain('<strong>second</strong>')
    expect(host.innerHTML).not.toContain('first')

    app.unmount()
  })
})
