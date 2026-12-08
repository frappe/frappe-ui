<template>
  <!-- A combo reads left to right in every locale, and its arrows name
       physical keys, so neither mirrors. -->
  <span
    dir="ltr"
    class="inline-flex items-center"
    :class="
      isChip
        ? chipSizeClasses[size].gap
        : ['gap-0.5 text-ink-gray-5', ghostSizeClasses[size].text]
    "
    :aria-label="ariaLabel"
    :role="ariaLabel ? 'img' : undefined"
    data-slot="keyboard-shortcut"
    :data-variant="variant"
    :data-size="size"
    :data-bg="variant === 'subtle' ? 'true' : undefined"
  >
    <template v-if="isChip && parsedParts.length">
      <!-- Preflight gives `kbd` a monospace font; `font-sans` matches the text around it. -->
      <kbd
        v-for="(part, idx) in parsedParts"
        :key="idx + '-' + part.raw"
        class="inline-flex items-center justify-center rounded-1 font-sans text-ink-gray-5"
        :class="[chipVariantClasses[variant], chipSizeClasses[size].key]"
        data-slot="key"
        :data-key-type="part.type"
      >
        <span
          v-if="chipIconFor(part)"
          :class="chipIconFor(part)"
          class="size-3"
        />
        <span v-else :class="chipSizeClasses[size].text">{{
          part.display
        }}</span>
      </kbd>
    </template>
    <template v-else-if="parsedParts.length">
      <template v-for="(part, idx) in parsedParts" :key="idx + '-' + part.raw">
        <span
          v-if="part.type === 'cmd'"
          data-slot="key"
          :data-key-type="part.type"
        >
          <span class="lucide-command" :class="ghostSizeClasses[size].icon" />
        </span>
        <span
          v-else-if="part.type === 'shift'"
          data-slot="key"
          :data-key-type="part.type"
        >
          <span
            class="lucide-arrow-big-up"
            :class="ghostSizeClasses[size].icon"
          />
        </span>
        <span
          v-else-if="part.type === 'alt'"
          data-slot="key"
          :data-key-type="part.type"
        >
          <span class="lucide-option" :class="ghostSizeClasses[size].icon" />
        </span>
        <span v-else data-slot="key" :data-key-type="part.type">
          <span
            v-if="iconFor(part)"
            :class="[iconFor(part), ghostSizeClasses[size].icon]"
          />
          <span v-else class="leading-none uppercase">{{ part.display }}</span>
        </span>
        <span
          v-if="plusAfter[idx]"
          class="font-mono text-[10px] leading-none opacity-60"
          aria-hidden="true"
          data-slot="separator"
          >+</span
        >
      </template>
    </template>
    <template v-else>
      <slot></slot>
    </template>
    <!-- The root label already spells the alternatives. A labelled `role="img"`
         replaces its whole subtree, so these chips need no `aria-hidden`. -->
    <span
      v-if="uniqueAltCombos.length"
      class="ms-1 inline-flex items-center gap-1.5"
      data-slot="alt-combos"
    >
      <template
        v-for="(altCombo, i) in uniqueAltCombos"
        :key="'alt-' + i + altCombo"
      >
        <span class="text-xs text-ink-gray-4" aria-hidden="true">/</span>
        <KeyboardShortcut
          :combo="altCombo"
          :variant="variant"
          :size="size"
          :show-plus="showPlus"
        />
      </template>
    </span>
  </span>
</template>
<script setup lang="ts">
import { computed } from 'vue'
import {
  isMacPlatform,
  parseCombo,
  spellOut,
  type ComboPart,
} from '../../utils/keyboardShortcutCombo'
import { resolvePropValue } from '../../utils/resolvePropValue'
import { warnDeprecated } from '../../utils/warnDeprecated'
import type { KeyboardShortcutProps } from './types'

const isMac = computed(() => isMacPlatform())

const props = withDefaults(defineProps<KeyboardShortcutProps>(), {
  showPlus: 'auto',
  altCombos: () => [],
  useIcons: true,
})

const effectiveCombo = computed(() => props.combo)

type Variant = NonNullable<KeyboardShortcutProps['variant']>
type Size = NonNullable<KeyboardShortcutProps['size']>

const variants: Record<Variant, Variant> = {
  subtle: 'subtle',
  outline: 'outline',
  ghost: 'ghost',
}

const sizes: Record<Size, Size> = { sm: 'sm', md: 'md', lg: 'lg' }

const chipVariantClasses: Record<Variant, string> = {
  subtle: 'bg-surface-gray-2',
  outline: 'border border-outline-gray-2',
  ghost: '',
}

// Inter sits above centre in a chip, about 1px at sm and md; icons are already centred.
const chipSizeClasses: Record<
  Size,
  { gap: string; key: string; text: string }
> = {
  sm: {
    gap: 'gap-0.5',
    key: 'h-4 min-w-4 px-0.5 text-2xs',
    text: 'translate-y-px',
  },
  md: {
    gap: 'gap-0.5',
    key: 'h-5 min-w-5 px-1 text-xs',
    text: 'translate-y-px',
  },
  lg: {
    gap: 'gap-0.5',
    key: 'h-6 min-w-6 px-1.5 text-sm',
    text: 'translate-y-[0.5px]',
  },
}

// `md` is ghost's look from before `size` existed.
const ghostSizeClasses: Record<Size, { text: string; icon: string }> = {
  sm: { text: 'text-xs', icon: 'size-3' },
  md: { text: 'text-sm', icon: 'size-3' },
  lg: { text: 'text-base', icon: 'size-3.5' },
}

// `variant` has no `withDefaults` entry, so an unset one can fall back to `bg`.
const variant = computed(() => {
  if (props.variant === undefined) {
    if (!props.bg) return 'ghost'
    warnDeprecated('KeyboardShortcut `bg`', '`variant="subtle"`')
    return 'subtle'
  }
  return resolvePropValue(variants, props.variant, 'ghost', {
    component: 'KeyboardShortcut',
    prop: 'variant',
  })
})

const isChip = computed(() => variant.value !== 'ghost')

// `bg` chips were 24px before `size` existed, so an unset size keeps them there.
const size = computed(() =>
  resolvePropValue(sizes, props.size ?? (props.bg ? 'lg' : 'md'), 'md', {
    component: 'KeyboardShortcut',
    prop: 'size',
  }),
)

const parse = (raw?: string) => parseCombo(raw, isMac.value)

const parsedParts = computed<ComboPart[]>(() => parse(effectiveCombo.value))

// An icon key stands apart on its own, so "⌘K" and "⇧F2" need no `+`. Two text
// keys side by side do: "CTRL K" reads as one word, "CTRL+K" does not.
const plusAfter = computed<boolean[]>(() =>
  parsedParts.value
    .slice(0, -1)
    .map((part, idx) =>
      props.showPlus === 'auto'
        ? !(drawsIcon(part) || drawsIcon(parsedParts.value[idx + 1]))
        : props.showPlus,
    ),
)

const uniqueAltCombos = computed<string[]>(() => {
  if (!props.altCombos?.length) return []
  const seen = new Set<string>([
    parsedParts.value.map((p) => p.display).join('+'),
  ])
  return props.altCombos.filter((combo) => {
    const key = parse(combo)
      .map((p) => p.display)
      .join('+')
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
})

// A labelled `role="img"` replaces everything inside it, so the chips are not
// read a second time. Name the alternatives here or they are never announced.
// Without a combo the root has no label, so it takes no role and the fallback
// slot stays readable.
const ariaLabel = computed(() => {
  if (!parsedParts.value.length) return undefined
  const sequences = [
    spellOut(parsedParts.value),
    ...uniqueAltCombos.value.map((combo) => spellOut(parse(combo))),
  ]
  return 'Shortcut ' + sequences.join(', or ')
})

defineOptions({ name: 'KeyboardShortcut' })

defineSlots<{
  /** Fallback content shown when no `combo` is given. */
  default?: () => any
}>()

const keyIconMap: Record<string, string> = {
  '↑': 'lucide-arrow-up',
  '↓': 'lucide-arrow-down',
  '←': 'lucide-arrow-left',
  '→': 'lucide-arrow-right',
  '↵': 'lucide-corner-down-left',
  '⌫': 'lucide-delete',
  '⌦': 'lucide-arrow-big-right-dash',
}

// Own keys only: a plain lookup walks the prototype, so an unknown token like
// `constructor` would resolve to a function and be bound as a class.
const iconNameFor = (display: string): string | null =>
  Object.hasOwn(keyIconMap, display) ? keyIconMap[display] : null

// `ghost` draws ⌘, Shift and Alt as icons, and the keys `iconFor` covers.
function drawsIcon(part: ComboPart): boolean {
  return ['cmd', 'shift', 'alt'].includes(part.type) || iconFor(part) !== null
}

function iconFor(part: ComboPart): string | null {
  if (!props.useIcons) return null
  if (['cmd', 'shift', 'alt'].includes(part.type)) return null
  return iconNameFor(part.display)
}

// `useIcons` covers the non-modifier keys, the same set `iconFor` covers in
// `ghost`. A modifier glyph is not one of them, so ⌘ stays an icon either
// way and the chip variants agree with `ghost`.
function chipIconFor(part: ComboPart): string | null {
  if (part.type === 'cmd') return 'lucide-command'
  if (!props.useIcons) return null
  return iconNameFor(part.display)
}
</script>
