import {
  inject,
  onBeforeUnmount,
  toValue,
  watch,
  type MaybeRefOrGetter,
} from 'vue'
import { routerKey, type Router } from 'vue-router'
import { moduleSingleton } from '../utils/moduleSingleton'

/**
 * Lets the browser's Back (the phone's Back button or gesture) dismiss an
 * overlay instead of leaving the page.
 *
 * While `open` is true the overlay owns one history entry on the same URL.
 * Back pops it and calls `dismiss`. An overlay closed another way removes its
 * own entry. If `dismiss` leaves the overlay open (a non-dismissible overlay,
 * a "Discard changes?" confirm), it gets its entry back.
 *
 * `BottomSheet`, and `Dialog` below the `sm` breakpoint, already call it. Use
 * it for an overlay that is neither, such as a full-screen editor.
 *
 * Call it in `setup`. It works with or without Vue Router and never changes
 * the URL.
 */
export function useDismissOnBack(
  open: MaybeRefOrGetter<boolean>,
  dismiss: () => void,
): void {
  if (typeof window === 'undefined') return
  const stack = historyStack()
  stack.followRouter(inject(routerKey, null))
  const layer = stack.createLayer(dismiss)

  watch(
    () => toValue(open),
    (isOpen, wasOpen) => {
      if (isOpen) stack.open(layer)
      else if (wasOpen) stack.close(layer)
    },
    { immediate: true },
  )
  onBeforeUnmount(() => stack.close(layer))
}

interface Layer {
  id: string
  dismiss: () => void
  closedByBack: boolean
}

interface EntryState {
  // ids of the overlays open on this entry, bottom first
  frappeUIOverlays?: string[]
  // the page the entry was pushed on; a router replace copies the ids onto another page
  frappeUIOverlaysHref?: string
}

/**
 * Every open overlay, bottom first, and the history entries they own. One per
 * window: `popstate` and the history stack are window-wide.
 */
class HistoryStack {
  layers: Layer[] = []
  // ids stay unique across reloads, since history keeps entries from earlier loads
  loadId = Date.now().toString(36)
  nextLayerId = 0
  ownBacks = 0
  isUnwindScheduled = false
  pendingNavigations = 0
  unwindAfterNavigation = false
  routers = new WeakSet<Router>()

  constructor() {
    window.addEventListener('popstate', () => this.onPopState())
  }

  createLayer(dismiss: () => void): Layer {
    const layer: Layer = {
      id: `${this.loadId}-${++this.nextLayerId}`,
      closedByBack: false,
      dismiss: () => {
        layer.closedByBack = true
        dismiss()
      },
    }
    return layer
  }

  /**
   * A router navigation pushes its entry only once its guards and lazy page
   * have resolved. The unwind waits for it, so an overlay closed by the tap
   * that navigated pops nothing of the new page's. Tracked from `push` and
   * `replace` themselves, not from a guard: an app's slow global guard runs
   * before any guard added here, and the unwind would not wait for it.
   */
  followRouter(router: Router | null) {
    if (!router || this.routers.has(router)) return
    this.routers.add(router)
    const { push, replace } = router
    router.push = (to) => this.whileNavigating(push(to))
    router.replace = (to) => this.whileNavigating(replace(to))
  }

  whileNavigating<T>(navigation: Promise<T>): Promise<T> {
    this.pendingNavigations++
    return navigation.finally(() => {
      this.pendingNavigations--
      if (this.pendingNavigations || !this.unwindAfterNavigation) return
      this.unwindAfterNavigation = false
      this.scheduleUnwind()
    })
  }

  open(layer: Layer) {
    if (this.isLive(layer.id)) return
    this.layers.push(layer)
    // our own Back is still on its way; the entry is added once it lands
    if (!this.ownBacks) this.addEntry(layer)
  }

  /**
   * An overlay that opens as another closes (a menu item that opens a dialog)
   * takes over the closed one's entry instead of stacking on top of it.
   */
  addEntry(layer: Layer) {
    const ids = this.openIds
    const top = ids[ids.length - 1]
    if (top && !this.isLive(top)) {
      this.replaceIds([...ids.slice(0, -1), layer.id])
    } else {
      history.pushState(this.entryState([...ids, layer.id]), '')
    }
  }

  close(layer: Layer) {
    const index = this.layers.indexOf(layer)
    if (index < 0) return
    this.layers.splice(index, 1)
    if (layer.closedByBack) layer.closedByBack = false
    else this.scheduleUnwind()
  }

  onPopState() {
    if (this.ownBacks) {
      if (!--this.ownBacks) this.addMissingEntries()
      return
    }
    const stillOpen = this.openIds
    const closing = this.layers.filter((layer) => !stillOpen.includes(layer.id))
    ;[...closing].reverse().forEach((layer) => layer.dismiss())
    setTimeout(() => {
      const refused = closing.filter((layer) => this.isLive(layer.id))
      if (refused.length) this.restoreEntries(refused, stillOpen)
      this.scheduleUnwind()
    }, 0)
  }

  /**
   * Overlays that stayed open after Back (Discard changes?) get their entry
   * back. An overlay one of them opened to ask stays on top of it.
   */
  restoreEntries(refused: Layer[], stillOpen: string[]) {
    refused.forEach((layer) => (layer.closedByBack = false))
    const ids = this.openIds
    const below = [
      ...ids.filter((id) => stillOpen.includes(id)),
      ...refused.map((layer) => layer.id),
    ]
    const asking = ids.filter((id) => !stillOpen.includes(id))
    if (!asking.length) {
      return history.pushState(this.entryState(below), '')
    }
    this.replaceIds(below)
    history.pushState(this.entryState([...below, ...asking]), '')
  }

  /** Overlays that opened while our own Back was on its way. */
  addMissingEntries() {
    this.layers
      .filter((layer) => !this.openIds.includes(layer.id))
      .forEach((layer) => this.addEntry(layer))
  }

  /** Runs after the tap that closed the overlays, so a navigation it started stays on top. */
  scheduleUnwind() {
    if (this.isUnwindScheduled) return
    this.isUnwindScheduled = true
    setTimeout(() => this.unwind(), 0)
  }

  /** Pops the entries of overlays that closed without Back. */
  unwind() {
    this.isUnwindScheduled = false
    if (this.pendingNavigations) return void (this.unwindAfterNavigation = true)
    const ids = this.openIds
    let count = 0
    while (count < ids.length && !this.isLive(ids[ids.length - 1 - count]))
      count++
    if (!count) return
    // A router replace put the ids on an entry that now holds another page: drop only the ids.
    if (this.state.frappeUIOverlaysHref !== location.href) {
      return this.replaceIds(ids.slice(0, ids.length - count))
    }
    this.ownBacks++
    history.go(-count)
  }

  get state(): EntryState {
    return history.state || {}
  }

  get openIds(): string[] {
    return this.state.frappeUIOverlays || []
  }

  isLive(id: string) {
    return this.layers.some((layer) => layer.id === id)
  }

  replaceIds(ids: string[]) {
    history.replaceState({ ...history.state, frappeUIOverlays: ids }, '')
  }

  /** Keeps the router's own state on the entry. */
  entryState(ids: string[]) {
    return {
      ...history.state,
      frappeUIOverlays: ids,
      frappeUIOverlaysHref: location.href,
    }
  }
}

// Shared by every copy of this module, so a dev pre-bundle split still gives one stack.
function historyStack() {
  return moduleSingleton('dismissOnBack', () => new HistoryStack())
}
