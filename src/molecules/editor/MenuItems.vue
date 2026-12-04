<script setup lang="ts">
import { computed, ref, watch, type Component } from 'vue'
import type { CommandMenuItem, MenuGroupItem, MenuItem } from './menu'
import type { Editor } from './useEditor'
import Button from '#components/Button/Button.vue'
import Tooltip from '#components/Tooltip/Tooltip.vue'
import TooltipProvider from '#components/Tooltip/TooltipProvider.vue'

const props = defineProps<{
  editor: Editor | null
  items: MenuItem[]
  size?: 'xs' | 'sm'
}>()

// The editor from `useEditor` is built on `@tiptap/core` (not `@tiptap/vue-3`),
// so it isn't a reactive ref — `isActive`/`isDisabled` reads of `editor.state`
// won't re-render on their own. Bump a version on every transaction and touch it
// from each state read so toolbar buttons track the selection. Scoped per
// MenuItems instance, so it works with or without `<Editor>` (Primitives recipe).
const version = ref(0)
watch(
  () => props.editor,
  (editor, _old, onCleanup) => {
    if (typeof editor?.on !== 'function') return
    const bump = () => {
      version.value++
    }
    editor.on('transaction', bump)
    // States read before EditorContent mounts the view are wrong (most items
    // can't run yet), and mounting dispatches no transaction.
    editor.on('mount', bump)
    onCleanup(() => {
      editor.off('transaction', bump)
      editor.off('mount', bump)
    })
  },
  { immediate: true },
)

/** Active ("pressed") state for an item, re-evaluated on each transaction. */
function isPressed(item: CommandMenuItem): boolean {
  void version.value
  return !!props.editor && item.isActive?.(props.editor) === true
}

/** Disabled state for an item, re-evaluated on each transaction. */
function isItemDisabled(item: CommandMenuItem): boolean {
  void version.value
  return !props.editor || item.isDisabled?.(props.editor) === true
}

/** Display label, honoring state-dependent `getLabel` (e.g. merge vs split). */
function labelOf(item: CommandMenuItem): string {
  void version.value
  if (props.editor && item.getLabel) return item.getLabel(props.editor)
  return item.label
}

/** A command item that ships its own interactive component (e.g. color picker). */
function isComponentItem(
  item: MenuItem,
): item is CommandMenuItem & { component: Component } {
  return !('type' in item) && !!(item as CommandMenuItem).component
}

// Undo and redo point along the line, so they mirror on an RTL page.
const RTL_MIRRORED_ICONS = new Set(['lucide-undo-2', 'lucide-redo-2'])

function rtlMirrorClass(item: CommandMenuItem) {
  return typeof item.icon === 'string' && RTL_MIRRORED_ICONS.has(item.icon)
    ? 'rtl:-scale-x-100'
    : undefined
}

function isGroup(item: MenuItem): item is MenuGroupItem {
  return 'type' in item && item.type === 'group'
}

function isSeparator(item: MenuItem): item is { type: 'separator' } {
  return 'type' in item && item.type === 'separator'
}

/** An item is shown unless its `isAvailable` returns false (extension absent). */
function isAvailable(item: CommandMenuItem): boolean {
  if (!props.editor) return true
  return item.isAvailable?.(props.editor) !== false
}

// Self-pruning: drop unavailable command items and group sub-items, and any
// group left empty. Separators are pruned to match: a separator only survives
// if it follows a kept (non-separator) item, so pruning a bracketed group never
// leaves a leading, doubled, or trailing divider behind.
const visibleItems = computed<MenuItem[]>(() => {
  const result: MenuItem[] = []
  for (const item of props.items) {
    if (isSeparator(item)) {
      const last = result[result.length - 1]
      if (last && !isSeparator(last)) result.push(item)
    } else if (isGroup(item)) {
      const items = item.items.filter(isAvailable)
      if (items.length) result.push({ ...item, items })
    } else if (isAvailable(item)) {
      result.push(item)
    }
  }
  if (result.length && isSeparator(result[result.length - 1])) result.pop()
  return result
})

function run(item: CommandMenuItem, event?: MouseEvent) {
  if (props.editor && !item.isDisabled?.(props.editor)) {
    item.action(props.editor, {
      event,
      trigger: event?.currentTarget as HTMLElement | undefined,
    })
  }
}

const menuButtonSize = computed(() => props.size ?? 'xs')
</script>

<template>
  <!-- One shared provider so once any button's tooltip opens, neighbouring
       buttons show theirs instantly (skip-delay) — toolbar-friendly. Renderless,
       so the parent's flex layout is unaffected. -->
  <TooltipProvider>
    <template
      v-for="(item, index) in visibleItems"
      :key="`${'label' in item ? item.label : item.type}-${index}`"
    >
      <span
        v-if="isSeparator(item)"
        data-slot="menu-separator"
        class="mx-1 h-5 w-px bg-surface-gray-3"
        aria-hidden="true"
      />
      <component
        :is="item.component"
        v-else-if="isComponentItem(item) && editor"
        :editor="editor"
      >
        <template #default="trigger">
          <Button
            :size="menuButtonSize"
            variant="ghost"
            :icon="item.icon"
            :label="item.label"
            class="aria-pressed:bg-surface-gray-3"
            :aria-pressed="trigger.isActive === true || isPressed(item)"
            :disabled="isItemDisabled(item)"
            @click="isItemDisabled(item) ? undefined : trigger.onClick()"
          />
        </template>
      </component>
      <div
        v-else-if="isGroup(item)"
        data-slot="menu-group"
        class="flex items-center gap-1"
      >
        <span class="px-2 text-sm-medium text-ink-gray-7">{{
          item.label
        }}</span>
        <Tooltip
          v-for="groupItem in item.items"
          :key="groupItem.label"
          :text="groupItem.label"
        >
          <Button
            :size="menuButtonSize"
            variant="ghost"
            :icon="groupItem.icon"
            :label="groupItem.label"
            :class="[
              'aria-pressed:bg-surface-gray-3',
              rtlMirrorClass(groupItem),
            ]"
            :aria-pressed="isPressed(groupItem)"
            :disabled="isItemDisabled(groupItem)"
            @click="run(groupItem, $event)"
          />
        </Tooltip>
      </div>
      <Tooltip v-else :text="labelOf(item)">
        <Button
          :size="menuButtonSize"
          variant="ghost"
          :icon="item.icon"
          :label="labelOf(item)"
          :class="['aria-pressed:bg-surface-gray-3', rtlMirrorClass(item)]"
          :aria-pressed="isPressed(item)"
          :disabled="isItemDisabled(item)"
          @click="run(item, $event)"
        />
      </Tooltip>
    </template>
  </TooltipProvider>
</template>
