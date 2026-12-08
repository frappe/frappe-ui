// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, createApp, h } from 'vue'
import KeyboardShortcut from './KeyboardShortcut.vue'
import {
  _resetComboWarnings,
  parseCombo,
  spellOut,
} from '../../utils/keyboardShortcutCombo'
import { _resetResolvePropValue } from '../../utils/resolvePropValue'
import { _resetWarnDeprecated } from '../../utils/warnDeprecated'

function render(props: Record<string, unknown>): HTMLElement {
  const host = document.createElement('div')
  document.body.appendChild(host)
  createApp({ render: () => h(KeyboardShortcut, props) }).mount(host)
  return host
}

/** Rendered text of each key chip. `bg` draws every part as text or an icon. */
function keys(host: HTMLElement): string[] {
  return Array.from(host.querySelectorAll('[data-slot=key]')).map((el) =>
    (el.textContent ?? '').trim(),
  )
}

beforeEach(() => {
  _resetComboWarnings()
  _resetResolvePropValue()
  _resetWarnDeprecated()
})

afterEach(() => {
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('parseCombo', () => {
  it('reads every modifier the grammar defines', () => {
    expect(parseCombo('Mod+Ctrl+Alt+Shift+K', true).map((p) => p.type)).toEqual(
      ['cmd', 'ctrl', 'alt', 'shift', 'key'],
    )
    expect(parseCombo('Mod+K', true).map((p) => p.display)).toEqual(['⌘', 'K'])
    expect(parseCombo('Mod+K', false).map((p) => p.display)).toEqual([
      'Ctrl',
      'K',
    ])
  })

  it('collapses Mod and Ctrl into one chip off macOS', () => {
    expect(
      parseCombo('Mod+Ctrl+Alt+Shift+K', false).map((p) => p.display),
    ).toEqual(['Ctrl', 'Alt', 'Shift', 'K'])
    expect(spellOut(parseCombo('Mod+Ctrl+K', false))).toBe('Control + K')
  })

  it('ignores inherited object properties', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(parseCombo('constructor', false).map((p) => p.display)).toEqual([
      'constructor',
    ])
    expect(warn).toHaveBeenCalledTimes(1)
    expect(spellOut(parseCombo('toString', false))).toBe('toString')
  })

  it('reads the key names the combo grammar defines', () => {
    const display = (combo: string) =>
      parseCombo(combo, false).map((p) => p.display)
    expect(display('Digit1')).toEqual(['1'])
    expect(display('Slash')).toEqual(['/'])
    expect(display('Backtick')).toEqual(['`'])
    expect(display('Plus')).toEqual(['+'])
    expect(display('Equal')).toEqual(['='])
    expect(display('BracketLeft')).toEqual(['['])
    expect(display('Escape')).toEqual(['Esc'])
    expect(display('Insert')).toEqual(['Insert'])
    expect(display('F5')).toEqual(['F5'])
    expect(display('k')).toEqual(['K'])
  })

  it('warns once per token outside the grammar, and renders it as written', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    expect(parseCombo('cmd+K', false).map((p) => p.display)).toEqual([
      'cmd',
      'K',
    ])
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain('"cmd"')

    parseCombo('cmd+J', false)
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('warns about an empty part instead of dropping it', () => {
    // `Mod++K` is the plausible v0 fix-up for `key: '+'`. Dropping the empty
    // part drew ⌘ K for a combo `useKeyboardShortcut` refuses.
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    parseCombo('Mod++K', false)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain('An empty part')
  })

  it('warns about a modifier where the key belongs', () => {
    // `Mod+Shift` names no key, so it draws two chips and fires on nothing.
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    parseCombo('Mod+Shift', false)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain('"Shift"')
  })

  it('rejects the v0 aliases the display no longer accepts', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    for (const token of ['meta', 'command', 'option', 'esc', 'del', 'win']) {
      parseCombo(`${token}+P`, false)
    }
    expect(warn).toHaveBeenCalledTimes(6)
  })

  it('spells a combo for an aria-label, punctuation included', () => {
    expect(spellOut(parseCombo('Mod+Shift+ArrowUp', true))).toBe(
      'Command + Shift + Up Arrow',
    )
    expect(spellOut(parseCombo('Mod+BracketLeft', false))).toBe(
      'Control + Bracket Left',
    )
    expect(spellOut(parseCombo('Mod+Slash', false))).toBe('Control + Slash')
    expect(spellOut(parseCombo('Mod+Digit1', false))).toBe('Control + 1')
  })

  it('spells the shortened key names in full', () => {
    expect(spellOut(parseCombo('Escape', false))).toBe('Escape')
    expect(spellOut(parseCombo('PageUp', false))).toBe('Page Up')
    expect(spellOut(parseCombo('PageDown', false))).toBe('Page Down')
  })
})

describe('<KeyboardShortcut />', () => {
  it('renders the grammar key names as chips', () => {
    expect(
      keys(render({ combo: 'Mod+Shift+Digit1', variant: 'subtle' })),
    ).toEqual(['Ctrl', 'Shift', '1'])
    expect(keys(render({ combo: 'Slash', variant: 'subtle' }))).toEqual(['/'])
  })

  it('names the alternatives once, on a role that replaces the subtree', () => {
    const host = render({ combo: 'Mod+Backspace', altCombos: ['Delete'] })
    const root = host.querySelector('[data-slot=keyboard-shortcut]')
    expect(root?.getAttribute('aria-label')).toBe(
      'Shortcut Control + Backspace, or Delete',
    )
    // `note` is not a role whose children are presentational, so a reader met
    // every chip a second time. `img` is, which is what the label assumes.
    expect(root?.getAttribute('role')).toBe('img')
    expect(
      host
        .querySelector('[data-slot=keyboard-shortcut] [data-slot=alt-combos]')
        ?.hasAttribute('aria-hidden'),
    ).toBe(false)
  })

  it('leaves the chips unlabelled, since the root role replaces them', () => {
    // A per-key label is unreachable behind the root `role="img"`, and the
    // ones the chips carried were the glyph, not the word: `↵`, not `Enter`.
    for (const props of [
      { combo: 'Mod+Shift+Alt+Enter' },
      { combo: 'Mod+Shift+Alt+Enter', variant: 'subtle' },
    ]) {
      const host = render(props)
      expect(host.querySelectorAll('[data-slot=key] [role=img]').length).toBe(0)
      expect(host.querySelectorAll('[data-slot=key] [aria-label]').length).toBe(
        0,
      )
    }
  })

  it('takes no role without a combo, so the fallback slot stays readable', () => {
    const host = render({})
    const root = host.querySelector('[data-slot=keyboard-shortcut]')
    expect(root?.hasAttribute('role')).toBe(false)
    expect(root?.hasAttribute('aria-label')).toBe(false)
  })

  it('honours useIcons on chips, for the keys the prop names', () => {
    const withIcons = render({
      combo: 'Mod+Enter',
      variant: 'subtle',
      useIcons: true,
    })
    expect(
      withIcons.querySelector('[data-slot=key] .lucide-corner-down-left'),
    ).not.toBe(null)

    const withoutIcons = render({
      combo: 'Mod+Enter',
      variant: 'subtle',
      useIcons: false,
    })
    expect(
      withoutIcons.querySelector('[data-slot=key] .lucide-corner-down-left'),
    ).toBe(null)
    expect(keys(withoutIcons)).toEqual(['Ctrl', '↵'])
  })

  it('applies a caller class once, not once per bind', () => {
    const host = render({ combo: 'Mod+K', class: 'px-1' })
    const className =
      host.querySelector('[data-slot=keyboard-shortcut]')?.className ?? ''
    expect(className.split(/\s+/).filter((c) => c === 'px-1')).toEqual(['px-1'])
  })

  it('keeps the fallthrough override order for role and aria-label', () => {
    // Auto-inherit runs after the template's own `role` and `aria-label`, so a
    // caller value wins. Dropping the explicit `v-bind` must not change that.
    const host = render({
      combo: 'Mod+K',
      role: 'button',
      'aria-label': 'Open the palette',
      'data-testid': 'shortcut',
    })
    const root = host.querySelector('[data-slot=keyboard-shortcut]')
    expect(root?.getAttribute('role')).toBe('button')
    expect(root?.getAttribute('aria-label')).toBe('Open the palette')
    expect(root?.getAttribute('data-testid')).toBe('shortcut')
  })

  it('warns for a chip bound from a computed value, with no registration', () => {
    // Downstream apps bind `:combo` from a computed value, so the chip is the
    // only thing that can report a malformed combo. Before the fix this drew
    // Ctrl K and said nothing, while the matching half refused the same combo.
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const host = document.createElement('div')
    document.body.appendChild(host)
    createApp({
      setup: () => ({ combo: computed(() => 'Mod++K') }),
      template: '<KeyboardShortcut :combo="combo" />',
      components: { KeyboardShortcut },
    }).mount(host)

    expect(keys(host)).toEqual(['Ctrl', '', 'K'])
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain('An empty part')
  })

  it("draws + only between two text keys under the default 'auto'", () => {
    const plus = (combo: string, props: Record<string, unknown> = {}) =>
      render({ combo, ...props }).querySelectorAll('[data-slot=separator]')
        .length

    // jsdom reports no platform, so it stands in for Windows and Linux,
    // where Mod is the text key Ctrl.
    expect(plus('Mod+K')).toBe(1)
    expect(plus('Mod+Shift+K')).toBe(0)
    expect(plus('Shift+F2')).toBe(0)
    expect(plus('Mod+Enter')).toBe(0)
    expect(plus('Mod+Enter', { useIcons: false })).toBe(1)
    expect(plus('Mod+Shift+K', { altCombos: ['Mod+J'] })).toBe(1)

    vi.spyOn(navigator, 'platform', 'get').mockReturnValue('MacIntel')
    expect(plus('Mod+K')).toBe(0)
    expect(plus('Mod+Ctrl+K', { showPlus: 'auto' })).toBe(1)
  })

  it('draws every + or none when showPlus is a boolean', () => {
    const plus = (props: Record<string, unknown>) =>
      render({ combo: 'Mod+Shift+K', ...props }).querySelectorAll(
        '[data-slot=separator]',
      ).length

    expect(plus({ showPlus: true })).toBe(2)
    // A bare `show-plus` attribute arrives as '' and still means true.
    expect(plus({ showPlus: '' })).toBe(2)
    expect(plus({ showPlus: false })).toBe(0)
  })

  it('marks the subtle variant with data-bg', () => {
    const plain = render({ combo: 'Mod+K' })
    expect(
      plain
        .querySelector('[data-slot=keyboard-shortcut]')
        ?.hasAttribute('data-bg'),
    ).toBe(false)

    const bg = render({ combo: 'Mod+K', variant: 'subtle' })
    expect(
      bg
        .querySelector('[data-slot=keyboard-shortcut]')
        ?.getAttribute('data-bg'),
    ).toBe('true')
  })

  it('draws subtle and outline as chips, and ghost as plain glyphs', () => {
    const root = (props: Record<string, unknown>) =>
      render({ combo: 'Mod+K', ...props }).querySelector(
        '[data-slot=keyboard-shortcut]',
      )!
    const chip = (props: Record<string, unknown>) =>
      render({ combo: 'K', ...props }).querySelector('kbd')

    expect(chip({})).toBeNull()
    expect(chip({ variant: 'ghost' })).toBeNull()
    expect(chip({ variant: 'subtle' })!.classList).toContain(
      'bg-surface-gray-2',
    )
    expect(chip({ variant: 'outline' })!.classList).toContain('border')
    expect(chip({ variant: 'outline' })!.classList).not.toContain(
      'bg-surface-gray-2',
    )
    expect(root({}).getAttribute('data-variant')).toBe('ghost')
    expect(root({ variant: 'outline' }).getAttribute('data-variant')).toBe(
      'outline',
    )
  })

  it('sizes chips with size, in the sans font and ink-gray-5', () => {
    const chip = (props: Record<string, unknown>) =>
      render({ combo: 'K', variant: 'subtle', ...props }).querySelector('kbd')!
        .classList

    expect(chip({})).toContain('h-5')
    expect(chip({ size: 'sm' })).toContain('h-4')
    expect(chip({ size: 'lg' })).toContain('h-6')
    expect(chip({ size: 'sm' })).toContain('text-2xs')
    expect(chip({})).toContain('text-xs')
    expect(chip({ size: 'lg' })).toContain('text-sm')
    for (const size of ['sm', 'md', 'lg']) {
      expect(chip({ size })).toContain('font-[inherit]')
      expect(chip({ size })).toContain('text-ink-gray-5')
    }
    expect(
      render({ combo: 'K', variant: 'outline', size: 'sm' })
        .querySelector('[data-slot=keyboard-shortcut]')!
        .getAttribute('data-size'),
    ).toBe('sm')
  })

  it('sizes ghost text and icons with size, md unchanged', () => {
    const ghost = (size?: string) =>
      render({ combo: 'Shift+K', ...(size && { size }) }).querySelector(
        '[data-slot=keyboard-shortcut]',
      )!
    expect(ghost().classList).toContain('text-sm')
    expect(ghost().querySelector('.lucide-arrow-big-up')!.classList).toContain(
      'size-3',
    )
    expect(ghost('sm').classList).toContain('text-xs')
    expect(ghost('lg').classList).toContain('text-base')
    expect(
      ghost('lg').querySelector('.lucide-arrow-big-up')!.classList,
    ).toContain('size-3.5')
    expect(ghost('lg').getAttribute('data-size')).toBe('lg')
  })

  it('falls back to defaults for unknown variant and size values', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    expect(
      render({ combo: 'K', variant: 'solid' }).querySelector('kbd'),
    ).toBeNull()
    expect(
      render({ combo: 'K', variant: 'subtle', size: 'xl' }).querySelector(
        'kbd',
      )!.classList,
    ).toContain('h-5')
    expect(warn).toHaveBeenCalled()
  })

  it('keeps bg working as variant="subtle" and warns that it is deprecated', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const host = render({ combo: 'K', bg: true })
    expect(host.querySelector('kbd')!.classList).toContain('bg-surface-gray-2')
    expect(host.querySelector('kbd')!.classList).toContain('h-6')
    expect(
      render({ combo: 'K', bg: true, size: 'sm' }).querySelector('kbd')!
        .classList,
    ).toContain('h-4')
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('bg'))
    expect(
      render({ combo: 'K', bg: true, variant: 'outline' }).querySelector('kbd')!
        .classList,
    ).toContain('border')
  })
})
