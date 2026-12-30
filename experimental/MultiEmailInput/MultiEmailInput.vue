<script setup lang="ts">
import { computed, nextTick, reactive, ref, useAttrs, watch } from 'vue'
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxViewport,
  TagsInputInput,
  TagsInputItem,
  TagsInputItemDelete,
  TagsInputRoot,
} from 'reka-ui'
import { physicalSide } from '#utils/document.ts'
import Avatar from '../../src/components/Avatar/Avatar.vue'
import ItemListRow from '../../src/components/ItemListRow/ItemListRow.vue'
import { Spinner } from '../../src/components/Spinner'
import {
  InputDescription,
  InputError,
  InputLabel,
  LabelingWrapper,
} from '../../src/components/InputLabeling'
import { useInputLabeling } from '../../src/composables/useInputLabeling'
import { useReactiveSlots } from '../../src/composables/useReactiveSlots'
import { usePortalTarget } from '../../src/composables/usePortalTarget'
import {
  inputFontSizeClasses,
  isValidEmail,
  itemClasses,
  itemRootSizeClasses,
  splitEmailTokens,
  extractEmail,
  toItemListSize,
} from './utils'
import type {
  MultiEmailInputProps,
  MultiEmailInputEmits,
  MultiEmailInputExposed,
  MultiEmailInputSlots,
  MultiEmailOption,
} from './types'

defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<MultiEmailInputProps>(), {
  options: () => [],
  loading: false,
  size: 'sm',
  placeholder: 'Add email…',
  loadingText: 'Loading...',
  disabled: false,
  side: 'bottom',
  align: 'start',
  offset: 4,
})

const emit = defineEmits<MultiEmailInputEmits>()
const slots = useReactiveSlots<MultiEmailInputSlots>()
const attrs = useAttrs()

// `portalTo` stays undefaulted on purpose: a `'body'` default outranks the
// host's target and silently defeats embedding.
const portalTarget = usePortalTarget(() => props.portalTo)

const model = defineModel<string[]>({ default: () => [] })

const query = ref('')
const open = ref(false)
const rootRef = ref<{ highlightFirstItem?: () => void } | null>(null)

const {
  inputId,
  labelId,
  descriptionId,
  errorMessageId,
  describedBy,
  hasError,
  errorLines,
  showDescription,
} = useInputLabeling(props, {
  size: () => props.size,
  disabled: () => props.disabled,
  hasLabelSlot: () => Boolean(slots.label),
  hasDescriptionSlot: () => Boolean(slots.description),
})

const hasLabeling = computed(() =>
  Boolean(
    props.label ||
    props.description ||
    hasError.value ||
    slots.label ||
    slots.description,
  ),
)

const inputAriaAttrs = computed(() => ({
  'aria-invalid': hasError.value || undefined,
  'aria-errormessage': hasError.value ? errorMessageId.value : undefined,
  'aria-describedby': describedBy.value,
  'aria-required': props.required || undefined,
}))

// Stable default arrow so createLabel doesn't allocate a closure per call.
const defaultCreateLabel = (value: string) => `Add "${value}"`
const validate = (value: string) => (props.validate ?? isValidEmail)(value)
const createLabel = (value: string) =>
  (props.createLabel ?? defaultCreateLabel)(value)

// Remember option metadata (avatar/name) for the addresses currently in the
// model, so a chip keeps its details even after the suggestion list changes
// (the host only returns matches for the current query). reactive() so a chip
// re-renders when its matching option arrives after the chip already exists.
const seenOptions = reactive(new Map<string, MultiEmailOption>())
watch(
  [() => props.options, model],
  ([options, current]) => {
    for (const option of options) {
      seenOptions.set(option.value.toLowerCase(), option)
    }
    // Keep only entries referenced by current chips, so the cache can't grow
    // past the model size across many searches.
    const keep = new Set(current.map((v) => v.toLowerCase()))
    for (const key of seenOptions.keys()) {
      if (!keep.has(key)) seenOptions.delete(key)
    }
  },
  { immediate: true },
)

function optionFor(value: string): MultiEmailOption | null {
  return seenOptions.get(value.toLowerCase()) ?? null
}

const selectedSet = computed(
  () => new Set(model.value.map((v) => v.toLowerCase())),
)

// Resolve each chip's option once per render (optionFor does a lowercased Map
// lookup); the template would otherwise call it ~5x per chip.
const chips = computed(() =>
  model.value.map((value, index) => {
    const option = optionFor(value)
    return { value, index, option, label: option?.label ?? value }
  }),
)

// Suggestions are host-filtered; we only drop anything already selected.
const suggestions = computed<MultiEmailOption[]>(() =>
  props.options.filter((o) => !selectedSet.value.has(o.value.toLowerCase())),
)

const typed = computed(() => query.value.trim())

// Offer an explicit "create" row when the typed value is a valid, new address.
const showCreateOption = computed(() => {
  const q = typed.value
  if (!q || !validate(q)) return false
  const lc = q.toLowerCase()
  if (selectedSet.value.has(lc)) return false
  return !suggestions.value.some((o) => o.value.toLowerCase() === lc)
})

// Most typing here is a new address, so an unmatched query shows nothing
// unless the host asked for an empty state.
const showEmpty = computed(
  () =>
    typed.value !== '' &&
    Boolean(props.emptyText || slots.empty) &&
    !props.loading &&
    !suggestions.value.length &&
    !showCreateOption.value,
)

// The spinner only for a typed query: the fetch primed on focus opens the
// list once it has results, rather than flashing a spinner over nothing.
const showLoading = computed(() => props.loading && typed.value !== '')

// The list opens only when it has something to show.
const hasContent = computed(
  () =>
    showLoading.value ||
    (!props.loading &&
      (suggestions.value.length > 0 || showCreateOption.value)) ||
    showEmpty.value,
)

const listOpen = computed(() => open.value && hasContent.value)

// Avatar has its own scale (`xs` 16px, `sm` 20px, `md` 24px), and the option
// row is `min-h-6`/`min-h-7`/`min-h-8`/`min-h-10` plus `ItemListRow`'s own
// padding. Step the avatar down with the row for the two small sizes rather
// than forwarding a size the row cannot draw — a `md` avatar is 24px, the
// whole height of an `xs` row before its `py-1`. `md` and `lg` rows both fit
// `md`; a 28px `lg` avatar would leave no room in a 32px `md` row.
const rowAvatarSize = computed(() =>
  props.size === 'xs' ? 'xs' : props.size === 'sm' ? 'sm' : 'md',
)

const boxClasses = computed(() => [
  'flex flex-wrap items-center gap-1.5 rounded-4 bg-surface-gray-2 px-1.5 py-1 transition-colors focus-within:ring-2 focus-within:ring-outline-gray-3',
  inputFontSizeClasses(props.size),
  props.disabled && 'cursor-not-allowed bg-surface-gray-1',
])

// Matches the design system's tag: 20px tall, padded 3px 4px 3px 6px, a 12px
// avatar (8px initials, as the xs avatar's would overflow) and close icon. The padding is 1px less on each side for the border.
const chipClasses =
  'inline-flex h-5 max-w-full items-center gap-1 rounded-2 border border-outline-gray-1 bg-surface-base py-0.5 ps-[5px] pe-[3px] text-xs leading-tighter text-ink-gray-7 transition-colors data-[disabled]:opacity-60 aria-[current=true]:ring-2 aria-[current=true]:ring-outline-gray-3'

const inputClasses = computed(() => [
  'min-w-[6rem] flex-1 border-0 bg-transparent p-0.5 text-ink-gray-8 outline-none ring-0 placeholder:text-ink-gray-4 focus:ring-0 disabled:cursor-not-allowed',
  inputFontSizeClasses(props.size),
])

function highlightFirst() {
  rootRef.value?.highlightFirstItem?.()
}

function removeAt(index: number) {
  const next = model.value.slice()
  next.splice(index, 1)
  model.value = next
}

// Clear the staging input after any committed change — a pick, a typed commit,
// a paste, or a chip delete. The model is the single source of truth; a host
// that wants per-address add/remove diffs `update:modelValue` itself.
watch(
  model,
  () => {
    if (query.value) query.value = ''
  },
  { deep: true },
)

watch(query, (q) => {
  emit('update:query', q)
  if (q && !props.disabled) open.value = true
  nextTick(highlightFirst)
})

function onFocus(event: FocusEvent) {
  emit('focus', event)
  if (props.disabled) return
  open.value = true
  // prime suggestions on first focus when the host hasn't fetched anything yet
  if (!props.options.length && !query.value) emit('update:query', '')
}

// Focus opens the list once; a click reopens it after a pick or Escape.
function onClick() {
  if (!props.disabled) open.value = true
}

// Reka closes on blur and Escape, and clears the query, only while its list is
// mounted. A hidden list hears neither, so close the way reka would; otherwise
// a fetch landing later reopens a field the user has left.
function close() {
  open.value = false
  query.value = ''
}

function onBlur(event: FocusEvent) {
  emit('blur', event)
  if (listOpen.value) return
  const control = (event.target as HTMLElement).closest('[data-slot="control"]')
  // Same check as reka: a frame later, focus has settled (a chip's delete
  // button stays inside; switching windows keeps the input active).
  requestAnimationFrame(() => {
    if (!control?.contains(document.activeElement)) close()
  })
}

function onEnter() {
  const q = typed.value
  if (!q) return
  // Valid addresses and matching suggestions are committed by Combobox selecting
  // the highlighted row (the create row's value IS the typed address). Only when
  // nothing is selectable do we surface invalid feedback.
  if (validate(q) || suggestions.value.length) return
  emit('invalid', q)
}

function onPaste(event: ClipboardEvent) {
  const text = event.clipboardData?.getData('text')
  if (!text || !/[,;\n\r\t]/.test(text)) return // single token → normal typing
  event.preventDefault()
  const seen = new Set(selectedSet.value)
  const additions: string[] = []
  for (const token of splitEmailTokens(text)) {
    const email = extractEmail(token)
    if (!email) continue
    if (!validate(email)) {
      emit('invalid', email)
      continue
    }
    const lc = email.toLowerCase()
    if (seen.has(lc)) continue
    seen.add(lc)
    additions.push(email)
  }
  if (additions.length) model.value = [...model.value, ...additions]
  query.value = ''
}

function focus() {
  ;(document.getElementById(inputId.value) as HTMLInputElement | null)?.focus()
}

function reset() {
  model.value = []
}

defineExpose<MultiEmailInputExposed>({ focus, reset })
defineSlots<MultiEmailInputSlots>()
</script>

<template>
  <LabelingWrapper
    :enabled="hasLabeling"
    :wrapper-class="['space-y-1.5', attrs.class as any]"
    :wrapper-style="attrs.style as any"
  >
    <InputLabel
      v-if="label || $slots.label"
      :id="labelId"
      :for-id="inputId"
      :label="label"
      :required="required"
      class="text-p-sm-medium text-ink-gray-7"
    >
      <template v-if="$slots.label" #default="slotProps">
        <slot name="label" v-bind="slotProps" />
      </template>
    </InputLabel>

    <ComboboxRoot
      ref="rootRef"
      v-model="model"
      multiple
      ignore-filter
      :open="listOpen"
      :disabled="disabled"
      class="relative"
      @update:open="open = $event"
    >
      <ComboboxAnchor as-child>
        <TagsInputRoot
          v-model="model"
          :disabled="disabled"
          delimiter=""
          :add-on-paste="false"
          :add-on-tab="false"
          :add-on-blur="false"
          data-slot="control"
          :data-size="size"
          :data-disabled="disabled ? '' : undefined"
          :data-invalid="hasError ? 'true' : undefined"
          :class="[boxClasses, hasLabeling ? null : (attrs.class as any)]"
          :style="hasLabeling ? null : (attrs.style as any)"
        >
          <TagsInputItem
            v-for="chip in chips"
            :key="chip.value"
            :value="chip.value"
            data-slot="tag"
            :class="chipClasses"
          >
            <slot
              name="tag"
              :value="chip.value"
              :option="chip.option"
              :index="chip.index"
              :remove-tag="() => removeAt(chip.index)"
            >
              <Avatar
                class="size-3 [&>div]:text-[8px]"
                :image="chip.option?.avatar"
                :label="chip.label"
                size="xs"
              />
              <span class="truncate">{{ chip.label }}</span>
              <TagsInputItemDelete
                :aria-label="`Remove ${chip.value}`"
                class="inline-flex shrink-0 items-center justify-center rounded-1 text-ink-gray-7 transition hover:text-ink-gray-9"
              >
                <span class="lucide-x size-3" />
              </TagsInputItemDelete>
            </slot>
          </TagsInputItem>

          <ComboboxInput v-model="query" as-child>
            <TagsInputInput
              :id="inputId"
              data-slot="input"
              autocomplete="off"
              :placeholder="model.length ? '' : placeholder"
              :disabled="disabled"
              :class="inputClasses"
              v-bind="inputAriaAttrs"
              @keydown.enter.prevent="onEnter"
              @keydown.esc="close"
              @paste="onPaste"
              @focus="onFocus"
              @click="onClick"
              @blur="onBlur"
            />
          </ComboboxInput>
        </TagsInputRoot>
      </ComboboxAnchor>

      <ComboboxPortal :to="portalTarget">
        <ComboboxContent
          data-slot="content"
          :data-size="size"
          position="popper"
          :side="physicalSide(side)"
          :align="align"
          :side-offset="offset"
          class="z-[100] min-w-[--reka-combobox-trigger-width] overflow-hidden rounded-6 bg-surface-elevation-2 shadow-2xl"
          @open-auto-focus.prevent
        >
          <ComboboxViewport class="max-h-60 overflow-auto p-1">
            <div
              v-if="showLoading"
              data-slot="loading"
              class="flex items-center gap-2 px-2 py-1.5 text-base text-ink-gray-5"
            >
              <Spinner class="size-4" />
              <span>{{ loadingText }}</span>
            </div>

            <template v-else>
              <!-- Rendered before suggestions so a valid typed address is the
                   highlighted row, and Enter commits what the user typed. -->
              <ComboboxItem
                v-if="showCreateOption"
                :value="typed"
                data-slot="item"
                data-create="true"
                :data-size="size"
                :text-value="typed"
                :class="[itemClasses, itemRootSizeClasses(size)]"
              >
                <ItemListRow :size="toItemListSize(size)">
                  <template #prefix>
                    <span
                      class="grid size-7 place-items-center text-ink-gray-5"
                      aria-hidden="true"
                    >
                      <span class="lucide-mail size-4" />
                    </span>
                  </template>
                  <template #label>
                    <div class="min-w-0 truncate text-ink-gray-8">
                      {{ createLabel(typed) }}
                    </div>
                  </template>
                </ItemListRow>
              </ComboboxItem>

              <ComboboxItem
                v-for="option in suggestions"
                :key="option.value"
                :value="option.value"
                :disabled="option.disabled"
                :text-value="`${option.label} ${option.value}`"
                data-slot="item"
                :data-size="size"
                :class="[itemClasses, itemRootSizeClasses(size)]"
              >
                <ItemListRow
                  :size="toItemListSize(size)"
                  :disabled="option.disabled"
                >
                  <template #prefix>
                    <slot name="item-prefix" :item="option" :query="query">
                      <Avatar
                        :image="option.avatar"
                        :label="option.label"
                        :size="rowAvatarSize"
                      />
                    </slot>
                  </template>
                  <template #label>
                    <slot name="item-label" :item="option" :query="query">
                      <div class="min-w-0">
                        <div class="truncate text-ink-gray-8">
                          {{ option.label }}
                        </div>
                        <div
                          v-if="option.label !== option.value"
                          class="truncate text-p-sm text-ink-gray-5"
                        >
                          {{ option.value }}
                        </div>
                      </div>
                    </slot>
                  </template>
                  <template v-if="$slots['item-suffix']" #suffix>
                    <slot name="item-suffix" :item="option" :query="query" />
                  </template>
                </ItemListRow>
              </ComboboxItem>

              <div
                v-if="showEmpty"
                data-slot="empty"
                class="px-2 py-1.5 text-base text-ink-gray-5"
              >
                <slot name="empty" :query="query">{{ emptyText }}</slot>
              </div>
            </template>
          </ComboboxViewport>
        </ComboboxContent>
      </ComboboxPortal>
    </ComboboxRoot>

    <InputDescription
      v-if="showDescription || $slots.description"
      :id="descriptionId"
      :description="description"
    >
      <slot v-if="$slots.description" name="description" />
    </InputDescription>
    <InputError v-if="hasError" :id="errorMessageId" :lines="errorLines" />
  </LabelingWrapper>
</template>
