<script setup lang="ts">
// Flat line art in the lucide style: 1.5px non-scaling strokes that follow the text colour, fills
// from the pane's own surface token so the pile stacks cleanly. Static. Three lucide envelopes in a
// loose fan; the top one tilts right and carries a small stamp in its corner.
const PANE = 'fill-surface-gray-1'
const FLAP = 'm22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7'
</script>

<template>
  <svg
    class="h-auto w-[7.5rem] text-ink-gray-5"
    viewBox="28 20 62 46"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <g transform="rotate(-14 50 38) translate(32 20) scale(1.5)">
      <rect
        x="2"
        y="4"
        width="20"
        height="16"
        rx="2"
        vector-effect="non-scaling-stroke"
        :class="PANE"
      />
      <path :d="FLAP" vector-effect="non-scaling-stroke" />
    </g>
    <g transform="rotate(-2 56 43) translate(38 25) scale(1.5)">
      <rect
        x="2"
        y="4"
        width="20"
        height="16"
        rx="2"
        vector-effect="non-scaling-stroke"
        :class="PANE"
      />
      <path :d="FLAP" vector-effect="non-scaling-stroke" />
    </g>
    <g transform="rotate(9 64 47) translate(46 29) scale(1.5)">
      <rect
        x="2"
        y="4"
        width="20"
        height="16"
        rx="2"
        vector-effect="non-scaling-stroke"
        :class="PANE"
      />
      <path :d="FLAP" vector-effect="non-scaling-stroke" />
      <rect
        x="16.2"
        y="5.4"
        width="4.4"
        height="5.4"
        rx=".7"
        vector-effect="non-scaling-stroke"
        :class="PANE"
      />
      <rect
        x="17.3"
        y="6.5"
        width="2.2"
        height="3.2"
        rx=".3"
        vector-effect="non-scaling-stroke"
      />
    </g>
  </svg>
</template>
