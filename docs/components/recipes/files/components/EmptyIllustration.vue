<script setup lang="ts">
// Flat line art in the lucide style: 1.3px strokes in the viewBox's units (they render at about
// 1.5px) that follow the text colour, fills from the surface tokens, so it flips with the theme.
// Static, no animation. Two lucide file-text pages overlap above a drop line.
const SHEET = 'fill-surface-base'
const FAINT = 'text-ink-gray-4'
const PAGE =
  'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z'
const FOLD = 'M14 2v5a1 1 0 0 0 1 1h5M16 13H8M16 17H8M10 9H8'
</script>

<template>
  <svg
    class="h-auto w-[5.5rem] text-ink-gray-5 max-sm:w-[4.4rem]"
    viewBox="20 0 76 84"
    fill="none"
    stroke="currentColor"
    stroke-width="1.3"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <g transform="rotate(-10 50 28) translate(32 10) scale(1.5)">
      <path :d="PAGE" vector-effect="non-scaling-stroke" :class="SHEET" />
      <path :d="FOLD" vector-effect="non-scaling-stroke" />
    </g>
    <g transform="rotate(7 65 16) translate(47 -2) scale(1.5)">
      <path :d="PAGE" vector-effect="non-scaling-stroke" :class="SHEET" />
      <path :d="FOLD" vector-effect="non-scaling-stroke" />
    </g>
    <path d="M32 54H86" />
    <path d="M40 62H78" stroke-dasharray="3 4" :class="FAINT" />
    <path d="M54 72l5 5 5-5" :class="FAINT" />
  </svg>
</template>
