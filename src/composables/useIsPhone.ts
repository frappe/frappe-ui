import {
  breakpointsTailwind,
  createSharedComposable,
  useBreakpoints,
} from '@vueuse/core'

/** Below the `sm` breakpoint. One media query for every caller, not one each. */
export const useIsPhone = createSharedComposable(() =>
  useBreakpoints(breakpointsTailwind).smaller('sm'),
)
