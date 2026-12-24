import { type App, type Component, createApp, h } from 'vue'
import { PageDirection } from '#components/FrappeUIProvider/PageDirection.ts'
import {
  autoUpdate,
  computePosition,
  flip,
  offset,
  shift,
  type Placement,
  type Strategy,
} from '@floating-ui/dom'

export interface VirtualReference {
  getBoundingClientRect: () => DOMRect
}

export interface FloatingPopupOptions<P extends Record<string, unknown>> {
  anchor: HTMLElement
  component: Component
  props: P
  virtualReference?: VirtualReference
  closeOnAnchorPointerDown?: boolean
  /**
   * Close the popup when Escape is pressed. Defaults to `true`.
   * Set `false` when the mounted component needs to handle Escape itself
   * (e.g. a multi-step popup where Escape first steps back, then closes).
   */
  closeOnEscape?: boolean
  /**
   * Play a fast origin-aware appear animation on the floating wrapper (scales
   * out from the edge nearest the anchor, using the *resolved* placement). Leave
   * off for popups that wrap their content in `EditorPopover`, which animates
   * itself. Defaults to `false`.
   */
  animate?: boolean
  floatingOptions?: {
    placement?: Placement
    strategy?: Strategy
    offset?: number | [number, number]
  }
}

export interface FloatingPopupHandle {
  floating: HTMLElement | null
  update: () => void
  destroy: () => void
}

export function useFloatingPopup<P extends Record<string, unknown>>(
  options: FloatingPopupOptions<P>,
): FloatingPopupHandle {
  const { anchor, component, props, virtualReference } = options
  const floatingOptions = options.floatingOptions ?? {}
  const reference = virtualReference ?? anchor
  const appendTo = anchor.closest('[role="dialog"]') || document.body

  const floating = document.createElement('div')
  floating.style.position = floatingOptions.strategy ?? 'absolute'
  floating.style.left = '0'
  floating.style.top = '0'
  floating.style.zIndex = '100'
  appendTo.appendChild(floating)

  let app: App | null = createApp({
    render() {
      return h(PageDirection, () => h(component, props))
    },
  })
  app.mount(floating)

  let cleanupAutoUpdate: (() => void) | null = null
  let destroyed = false
  let animated = false

  const update = () => {
    if (destroyed) return
    void computePosition(reference, floating, {
      placement: floatingOptions.placement ?? 'top',
      strategy: floatingOptions.strategy ?? 'absolute',
      middleware: [
        offset(normalizeOffset(floatingOptions.offset)),
        flip(),
        shift({ padding: 8 }),
      ],
    }).then(({ x, y, strategy, placement }) => {
      if (destroyed) return
      Object.assign(floating.style, {
        position: strategy,
        left: `${x}px`,
        top: `${y}px`,
      })
      // First positioned frame: set the origin from the resolved placement and
      // trigger the enter animation once (so it scales from the edge nearest the
      // anchor, not from 0,0 before positioning).
      if (options.animate && !animated) {
        animated = true
        floating.style.transformOrigin = transformOriginFor(placement)
        floating.classList.add('editor-floating-pop')
      }
    })
  }

  const handle: FloatingPopupHandle = {
    floating,
    update,
    destroy() {
      if (destroyed) return
      destroyed = true
      cleanupAutoUpdate?.()
      cleanupAutoUpdate = null
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeydown, true)
      app?.unmount()
      floating.remove()
      app = null
      handle.floating = null
    },
  }

  function onPointerDown(event: PointerEvent) {
    const target = event.target as Node | null
    if (!target) return
    if (floating.contains(target)) return
    if (!options.closeOnAnchorPointerDown && anchor.contains(target)) return
    handle.destroy()
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && options.closeOnEscape !== false) handle.destroy()
  }

  cleanupAutoUpdate = autoUpdate(reference, floating, update)
  requestAnimationFrame(() => {
    if (destroyed) return
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeydown, true)
  })
  update()

  return handle
}

function normalizeOffset(value: number | [number, number] | undefined) {
  if (Array.isArray(value)) return { mainAxis: value[1], crossAxis: value[0] }
  return value ?? 4
}

/**
 * CSS `transform-origin` for a popup at the given (resolved) placement: the
 * point on the floating box nearest the anchor. A menu placed `right-start`
 * grows from its `left top` corner; `top` grows from `center bottom`, etc.
 */
function transformOriginFor(placement: Placement): string {
  const [side, align] = placement.split('-')
  const opposite: Record<string, string> = {
    top: 'bottom',
    bottom: 'top',
    left: 'right',
    right: 'left',
  }
  if (side === 'top' || side === 'bottom') {
    const x = align === 'start' ? 'left' : align === 'end' ? 'right' : 'center'
    return `${x} ${opposite[side]}`
  }
  const y = align === 'start' ? 'top' : align === 'end' ? 'bottom' : 'center'
  return `${opposite[side]} ${y}`
}
