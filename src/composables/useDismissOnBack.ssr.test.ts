/**
 * @vitest-environment node
 */

import { expect, it } from 'vitest'
import { createSSRApp, defineComponent } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { useDismissOnBack } from './useDismissOnBack'

it('renders on the server with an open overlay', async () => {
  const Overlay = defineComponent({
    setup() {
      useDismissOnBack(true, () => {})
      return () => 'open'
    },
  })

  expect(await renderToString(createSSRApp(Overlay))).toBe('open')
})
