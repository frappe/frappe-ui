<template>
  <!-- `--toast-offset-bottom` lifts the stack above app chrome at the bottom,
       such as a tab bar. MobileShell sets it to its nav height. -->
  <Toaster
    :position="documentDir() === 'rtl' ? 'bottom-left' : 'bottom-right'"
    :offset="{ bottom: 'calc(24px + var(--toast-offset-bottom, 0px))' }"
    :mobile-offset="{ bottom: 'calc(16px + var(--toast-offset-bottom, 0px))' }"
    :close-button="true"
    :expand="false"
    :rich-colors="false"
    :visible-toasts="3"
    :toast-options="{
      unstyled: true,
      classes: {
        toast:
          'group py-2.5 flex items-center px-4 bg-surface-gray-9 rounded-5 shadow-xl w-[360px] after:bg-transparent',
        title: 'text-p-base font-medium text-ink-base',
        description: 'text-p-base text-ink-base',
        icon: 'me-2 text-ink-base [&_svg]:size-4',
        closeButton:
          'order-1 ms-auto group-has-[[data-action]]:ms-0 grid place-items-center rounded-1 text-ink-base hover:bg-surface-gray-8 size-5 !transition-colors [&_svg]:size-4',
        actionButton:
          'flex shrink-0 items-center justify-center text-ink-blue-link font-medium py-1.5 px-2 h-7 text-base me-2 ms-auto bg-transparent hover:bg-surface-gray-8 rounded-4 !transition-colors',
        cancelButton:
          'flex text-ink-blue-link font-medium py-1.5 px-2 text-base hover:bg-surface-gray-8 transition-colors',
        error: '[&_[data-icon]]:text-ink-red-4',
        warning: '[&_[data-icon]]:text-ink-amber-4',
      },
    }"
  />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { Toaster } from 'vue-sonner'
import { documentDir } from '../../utils/document'
import { showEarlyToasts } from './toast'

onMounted(showEarlyToasts)
</script>

<style>
@import 'vue-sonner/style.css';

[data-sonner-toaster] {
  font-family: inherit;
}

/* --initial-height is measured on mount (loading state). After the promise
   resolves the toast grows (action button), so clamp to auto instead of the
   stale measured value. */
[data-sonner-toast][data-mounted='true'][data-expanded='true'] {
  height: auto;
}

/* In the collapsed stack vue-sonner clamps every non-front toast to the front
   toast's height (--front-toast-height) and hides their content. The content is
   hidden only on [data-styled='true'] toasts, which `unstyled` strips — so a
   multiline toast behind a single-line one spills its extra lines out the top.
   Replicate sonner's intended behavior and fade the collapsed back toasts out. */
[data-sonner-toast][data-expanded='false'][data-front='false'] > * {
  opacity: 0;
}

.sonner-loading-wrapper {
  position: static;
}

.sonner-loading-bar {
  background-color: var(--surface-gray-1);
}
</style>
