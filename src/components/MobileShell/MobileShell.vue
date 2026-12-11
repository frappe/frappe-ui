<template>
  <div
    data-slot="mobile-shell"
    class="fixed inset-0 flex touch-pinch-zoom flex-col overflow-hidden"
  >
    <!-- Pages teleport their headers here. Extra top padding clears the notch /
         status bar when running as an installed PWA (display-mode: standalone). -->
    <PageHeaderTarget
      ref="headerTarget"
      class="[@media(display-mode:standalone)]:pt-[env(safe-area-inset-top)]"
    />

    <!--
      Native momentum scroll (not ScrollArea's custom bar — a mobile surface
      wants the platform's own overscroll + inertia). Registered into the shared
      scroll-container registry so `shellScrollContainer` resolves it.
    -->
    <!-- The page's <main> landmark, so screen-reader users can jump straight
         to the content. -->
    <main
      ref="scroll"
      data-slot="mobile-shell-scroll"
      class="flex-1 overflow-y-auto overscroll-auto bg-surface-base [-webkit-overflow-scrolling:touch]"
    >
      <slot />
    </main>

    <slot name="nav" />
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  useTemplateRef,
} from 'vue'
import { useResizeObserver } from '@vueuse/core'
import PageHeaderTarget from '../PageHeader/PageHeaderTarget.vue'
import { pageHeaderTargetKey } from '../PageHeader/target'
import {
  registerShellScrollContainer,
  shellScrollElementKey,
  unregisterShellScrollContainer,
} from '../../composables/useShellScrolled'

defineSlots<{
  /** The routed page content, placed in the native-scrolling content area. */
  default?: () => any
  /** The bottom navigation — usually a `MobileNav`. */
  nav?: () => any
}>()

const scroll = useTemplateRef<HTMLElement>('scroll')
const headerTarget = ref<{ el: HTMLElement | null } | null>(null)

// SHELL-Q3: the shell owns both elements, so it hands them to its own subtree.
// The module registries stay as the fallback for what `inject` cannot reach.
provide(
  shellScrollElementKey,
  computed(() => scroll.value ?? null),
)
provide(
  pageHeaderTargetKey,
  computed(() => headerTarget.value?.el ?? null),
)

onMounted(() => scroll.value && registerShellScrollContainer(scroll.value))
onBeforeUnmount(
  () => scroll.value && unregisterShellScrollContainer(scroll.value),
)

// Toasts sit above the #nav bar, not on it: the nav takes the space below the
// scroll region, and its height changes with the safe-area inset.
const rootStyle = document.documentElement.style
useResizeObserver(scroll, () => {
  const el = scroll.value
  const shell = el?.parentElement
  if (!el || !shell) return
  const navHeight = shell.clientHeight - el.offsetTop - el.offsetHeight
  rootStyle.setProperty('--toast-offset-bottom', `${Math.max(0, navHeight)}px`)
})
onBeforeUnmount(() => rootStyle.removeProperty('--toast-offset-bottom'))
</script>
