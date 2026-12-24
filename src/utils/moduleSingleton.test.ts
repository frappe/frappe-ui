import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { moduleSingleton } from './moduleSingleton'

const keys = [
  'test-store',
  'test-falsy',
  'test-count',
  'config',
  'dialog-stack',
]

beforeEach(() => {
  for (const key of keys) {
    for (const scope of ['', 'flow/chat', 'helpdesk']) {
      const symbol = scope
        ? Symbol.for('frappe-ui:' + JSON.stringify([scope, key]))
        : Symbol.for(`frappe-ui.${key}`)
      // Save the previous descriptor, then let the factory see a missing key.
      vi.stubGlobal(symbol, undefined)
      Reflect.deleteProperty(globalThis, symbol)
    }
  }
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetModules()
})

async function loadCopy(scope?: string) {
  vi.resetModules()
  vi.stubGlobal('__FRAPPE_UI_SCOPE__', scope)
  const config = await import('./config')
  const { dialog, dialogs } = await import('./dialog')
  return { ...config, dialog, dialogs }
}

describe('moduleSingleton', () => {
  // The bug this exists to prevent: Vite's dep pre-bundler cannot parse .vue,
  // so it inlines frappe-ui's .ts modules and leaves the SFCs as raw source.
  // A .ts module read from both sides is instantiated twice. Calling the
  // factory twice with the same key is that second instantiation.
  it('hands a second module instance the same object', () => {
    const first = moduleSingleton('test-store', () => ({ items: [1] }))
    const second = moduleSingleton('test-store', () => ({ items: [] }))

    expect(second).toBe(first)

    first.items.push(2)
    expect(second.items).toEqual([1, 2])
  })

  it('runs the factory exactly once, even for a falsy value', () => {
    let calls = 0
    const create = () => {
      calls++
      return 0
    }

    expect(moduleSingleton('test-falsy', create)).toBe(0)
    expect(moduleSingleton('test-falsy', create)).toBe(0)
    expect(calls).toBe(1)
  })

  it('keeps separate keys separate', () => {
    const store = moduleSingleton('test-store', () => ({ items: [] }))
    const count = moduleSingleton('test-count', () => ({ n: 0 }))

    expect(store).not.toBe(count)
  })

  it('shares dialogs and config only within the same build scope', async () => {
    const host = await loadCopy()
    const flow = await loadCopy('flow/chat')
    const copy = await loadCopy('flow/chat')
    const other = await loadCopy('helpdesk')

    flow.dialog.confirm({ title: 'Flow' })
    expect(copy.dialogs).toBe(flow.dialogs)
    expect(copy.dialogs.value).toHaveLength(1)
    expect(host.dialogs.value).toHaveLength(0)
    expect(other.dialogs.value).toHaveLength(0)

    copy.dialog.confirm({ title: 'Another' })
    expect(flow.dialogs.value).toHaveLength(2)
    const [first, second] = flow.dialogs.value
    expect(second.id).not.toBe(first.id)

    host.setConfig('requestBaseUrl', 'https://host.test')
    flow.setConfig('requestBaseUrl', 'https://flow.test')
    expect(flow.getConfig('requestBaseUrl')).toBe('https://flow.test')
    expect(copy.getConfig('requestBaseUrl')).toBe('https://flow.test')
    expect(host.getConfig('requestBaseUrl')).toBe('https://host.test')
    expect(other.getConfig('requestBaseUrl')).toBeNull()
  })

  it.each([undefined, ''])(
    'reuses the legacy store for scope %j',
    async (scope) => {
      vi.resetModules()
      vi.stubGlobal('__FRAPPE_UI_SCOPE__', scope)
      if (scope === undefined) {
        Reflect.deleteProperty(globalThis, '__FRAPPE_UI_SCOPE__')
      }
      const legacy = {}
      vi.stubGlobal(Symbol.for('frappe-ui.test-store'), legacy)
      const { moduleSingleton } = await import('./moduleSingleton')
      expect(moduleSingleton('test-store', () => ({}))).toBe(legacy)
    },
  )
})
