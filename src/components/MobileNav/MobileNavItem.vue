<template>
  <!--
    A real link when navigating somewhere new; a plain button when this item is
    already the current route (tap = scroll to top) or has no target. Switching
    the element on `isCurrent` — rather than preventing RouterLink's default —
    keeps the scroll-vs-navigate decision unambiguous. The 'button' string can't
    go through <component :is> (it collides with the global <Button>), so the
    button stays a literal v-else; the inner content is shared.
  -->
  <component
    :is="linkComponent"
    v-if="(route && !isCurrent) || (!route && href)"
    v-bind="linkAttrs"
    data-slot="mobile-nav-item"
    :data-state="resolvedActive ? 'active' : 'inactive'"
    :aria-label="label"
    :aria-current="isCurrent ? 'page' : undefined"
    class="flex min-h-14 flex-col items-center justify-center gap-1 py-2 transition active:scale-95"
    @click="emit('click', $event)"
  >
    <slot :active="resolvedActive">
      <Icon
        :icon="icon"
        :class="resolvedActive ? 'text-ink-gray-8' : 'text-ink-gray-5'"
        class="size-6"
      />
    </slot>
    <span
      class="text-xs-medium leading-tighter"
      :class="resolvedActive ? 'text-ink-gray-8' : 'text-ink-gray-5'"
    >
      {{ label }}
    </span>
  </component>

  <button
    v-else
    type="button"
    data-slot="mobile-nav-item"
    :data-state="resolvedActive ? 'active' : 'inactive'"
    :aria-label="label"
    :aria-current="isCurrent ? 'page' : undefined"
    class="flex min-h-14 flex-col items-center justify-center gap-1 py-2 transition active:scale-95"
    @click="onButtonClick"
  >
    <slot :active="resolvedActive">
      <Icon
        :icon="icon"
        :class="resolvedActive ? 'text-ink-gray-8' : 'text-ink-gray-5'"
        class="size-6"
      />
    </slot>
    <span
      class="text-xs-medium leading-tighter"
      :class="resolvedActive ? 'text-ink-gray-8' : 'text-ink-gray-5'"
    >
      {{ label }}
    </span>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import Icon from '../Icon/Icon.vue'
import { useNavLink } from '../shared/navLink'
import { scrollShellToTop } from '../../composables/useShellScrolled'
import type { MobileNavItemProps } from './types'

const props = defineProps<MobileNavItemProps>()
const emit = defineEmits<{ click: [event: MouseEvent] }>()
defineSlots<{
  /** Custom content in place of the default icon — an avatar, a badge. Receives `{ active }`. */
  default?: (props: { active: boolean }) => any
}>()

const { globals, linkComponent, linkAttrs, resolvedRoute } = useNavLink(props)

// Is this item's target the exact current route? Drives scroll-vs-navigate and
// aria-current — distinct from `active`, which may span a whole section.
const isCurrent = computed(() => {
  const target = resolvedRoute.value
  const current = globals?.$route
  if (!target || !current) return false
  // Vue Router treats trailing slashes as equivalent with non-strict routes.
  // Compare route records and params so tabs sharing a named record remain distinct.
  if (current.matched.length !== target.matched.length) return false
  if (!current.matched.every((record, index) => record === target.matched[index]))
    return false

  const currentKeys = Object.keys(current.params)
  const targetKeys = Object.keys(target.params)
  if (currentKeys.length !== targetKeys.length) return false

  return currentKeys.every((key) => {
    const actual = current.params[key]
    const expected = target.params[key]
    if (Array.isArray(actual) || Array.isArray(expected)) {
      return (
        Array.isArray(actual) &&
        Array.isArray(expected) &&
        actual.length === expected.length &&
        actual.every((value, index) => value === expected[index])
      )
    }
    return actual === expected
  })
})

// Explicit `active` wins (broad section highlight); otherwise fall back to the
// current-route match so simple navs light up the current item automatically.
const resolvedActive = computed(() => props.active ?? isCurrent.value)

function onButtonClick(event: MouseEvent) {
  // Reached only when this item is already current (or has no target): a tap
  // scrolls the shell's scroll container to the top.
  if (isCurrent.value) scrollShellToTop()
  emit('click', event)
}
</script>
