<template>
  <!--
    The root is the scroll area. `overscroll-y-contain` stops the browser's own
    pull to refresh and keeps a scroll that runs out from moving the page.
  -->
  <div
    ref="scroller"
    data-slot="pull-to-refresh"
    :data-state="state"
    :data-disabled="disabled || undefined"
    :aria-busy="state === 'refreshing' || undefined"
    class="relative overflow-y-auto overscroll-y-contain"
    @touchstart.passive="onTouchStart"
    @touchend.passive="onTouchEnd"
    @touchcancel.passive="cancel"
    @scroll.passive="trackTop"
  >
    <div
      data-slot="indicator"
      aria-hidden="true"
      class="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-center"
      :style="{ height: `${offset}px` }"
    >
      <div
        v-if="offset > HINT_MIN_OFFSET"
        class="flex items-center gap-2 text-base text-ink-gray-5"
      >
        <Spinner v-if="state === 'refreshing'" label="" class="size-4" />
        <span
          v-else
          class="lucide-arrow-down size-4 transition-transform duration-150 motion-reduce:transition-none"
          :class="{ 'rotate-180': state === 'ready' }"
        />
        <span>{{ hint }}</span>
      </div>
    </div>
    <div
      data-slot="content"
      class="flex min-h-full flex-col"
      :class="{
        'transition-transform duration-200 motion-reduce:transition-none':
          !isPulling,
      }"
      :style="offset ? { transform: `translateY(${offset}px)` } : undefined"
    >
      <slot />
    </div>
    <span class="sr-only" aria-live="polite">
      {{ state === 'refreshing' ? refreshingText : '' }}
    </span>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Spinner } from '../Spinner'
import { GESTURE_SLOP, isGestureClaimed } from '../../utils/touchGesture'
import type {
  PullToRefreshProps,
  PullToRefreshSlots,
  PullToRefreshState,
} from './types'

const props = withDefaults(defineProps<PullToRefreshProps>(), {
  pullText: 'Pull to refresh',
  releaseText: 'Release to refresh',
  refreshingText: 'Refreshing',
})
defineSlots<PullToRefreshSlots>()

/** Letting go at this pull (px, after damping) or more refreshes. */
const READY_OFFSET = 64
/** The furthest the content moves down, after damping. */
const MAX_OFFSET = 110
/** Where the content waits while the refresh runs. */
const REFRESHING_OFFSET = 52
/** The content follows the finger at this fraction of its travel. */
const DAMPING = 0.55
/** The hint shows once the gap above the content can fit it. */
const HINT_MIN_OFFSET = 8

const scroller = ref<HTMLElement | null>(null)
const offset = ref(0)
const isPulling = ref(false)
const isRefreshing = ref(false)

/** `undecided` until the finger moves past the slop, then locked. */
let phase: 'idle' | 'undecided' | 'pulling' = 'idle'
let startX = 0
let startY = 0
let isTrackingMoves = false

const state = computed<PullToRefreshState>(() => {
  if (isRefreshing.value) return 'refreshing'
  if (!isPulling.value) return 'idle'
  return offset.value >= READY_OFFSET ? 'ready' : 'pulling'
})

const hint = computed(() => {
  if (state.value === 'refreshing') return props.refreshingText
  return state.value === 'ready' ? props.releaseText : props.pullText
})

/*
 * A non-passive touchmove makes every scroll wait for script, so the listener
 * is there only while the scroller rests at its top, where a pull can start.
 * It is added before the touch: the browser decides at touchstart whether the
 * moves can be cancelled.
 */
function trackTop() {
  const el = scroller.value
  if (!el) return
  const isAtTop = !props.disabled && el.scrollTop <= 0
  if (isAtTop === isTrackingMoves) return
  isTrackingMoves = isAtTop
  if (isAtTop) {
    el.addEventListener('touchmove', onTouchMove, { passive: false })
  } else {
    el.removeEventListener('touchmove', onTouchMove)
  }
}

onMounted(trackTop)
onBeforeUnmount(() =>
  scroller.value?.removeEventListener('touchmove', onTouchMove),
)
watch(
  () => props.disabled,
  (disabled) => {
    if (disabled) cancel()
    trackTop()
  },
)

function onTouchStart(event: TouchEvent) {
  if (event.touches.length !== 1) return cancel()
  if (props.disabled || isRefreshing.value) return
  if (!scroller.value || scroller.value.scrollTop > 0) return
  if (isGestureClaimed(event.target)) return
  startX = event.touches[0].clientX
  startY = event.touches[0].clientY
  phase = 'undecided'
}

function onTouchMove(event: TouchEvent) {
  if (phase === 'idle') return
  // A move something inside already claimed, such as a lifted card, is theirs.
  if (event.defaultPrevented || event.touches.length !== 1) return cancel()
  const dx = event.touches[0].clientX - startX
  const dy = event.touches[0].clientY - startY
  if (phase === 'undecided') {
    if (Math.abs(dx) < GESTURE_SLOP && Math.abs(dy) < GESTURE_SLOP) return
    // Upward scrolls the content; mostly sideways is a swipe, such as tabs.
    if (dy <= 0 || Math.abs(dx) > Math.abs(dy)) return cancel()
    phase = 'pulling'
    isPulling.value = true
  }
  offset.value = dy > 0 ? Math.min(MAX_OFFSET, dy * DAMPING) : 0
  if (dy > 0 && event.cancelable) event.preventDefault()
}

/** Returns the refresh, so Vue reports an error `onRefresh` throws. */
function onTouchEnd() {
  const isReady = phase === 'pulling' && offset.value >= READY_OFFSET
  cancel()
  if (isReady && props.onRefresh) return refresh(props.onRefresh)
}

/** Ends the gesture. A refresh already running keeps its place. */
function cancel() {
  phase = 'idle'
  isPulling.value = false
  if (!isRefreshing.value) offset.value = 0
}

async function refresh(onRefresh: () => unknown) {
  isRefreshing.value = true
  offset.value = REFRESHING_OFFSET
  try {
    await onRefresh()
  } finally {
    isRefreshing.value = false
    offset.value = 0
  }
}
</script>
