<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Breadcrumbs,
  Button,
  PageHeader,
  PageHeaderMobile,
  useKeyboardShortcut,
} from 'frappe-ui'
import { usePhone } from '../../shell/phone'
import { useOpenTask } from '../lib/openTask'
import { emptyKind, list, navIds, taskById, taskRows } from '../lib/tasks'
import TaskListEmpty from './TaskListEmpty.vue'
import TaskListToolbar from './TaskListToolbar.vue'
import TaskNewDialog from './TaskNewDialog.vue'
import TaskSelectionBar from './TaskSelectionBar.vue'

// Everything around the list: the header, the toolbar, the empty states, the
// selection bar, the New task dialog and the keyboard. The list itself is the
// slot.
const newOpen = ref(false)
// On a phone the header is the view's name with New task as an icon.
const phone = usePhone()
const open = useOpenTask()

// J and K move the active row, Enter opens it, X selects it. They stand down
// while a menu or dialog is open, and Enter leaves a focused button alone.
const overlayOpen = () =>
  !!document.querySelector('[role="dialog"], [role="menu"], [role="listbox"]')
const onControl = () =>
  !!document.activeElement?.matches(
    'button, a, input, textarea, select, [role="checkbox"]',
  )

function move(step) {
  if (overlayOpen()) return
  const ids = navIds.value
  if (!ids.length) return
  list.keyboard = true
  const i = ids.indexOf(Number(list.active))
  list.active = String(
    i === -1 ? ids[0] : ids[Math.min(Math.max(i + step, 0), ids.length - 1)],
  )
}
useKeyboardShortcut({
  combo: 'J',
  description: 'Next task',
  group: 'Task list',
  handler: () => move(1),
})
useKeyboardShortcut({
  combo: 'K',
  description: 'Previous task',
  group: 'Task list',
  handler: () => move(-1),
})
useKeyboardShortcut({
  combo: 'Enter',
  description: 'Open task',
  group: 'Task list',
  preventDefault: false,
  handler: () => {
    if (overlayOpen() || onControl() || !list.active) return
    const task = taskById(Number(list.active))
    if (task) open(task)
  },
})
useKeyboardShortcut({
  combo: 'X',
  description: 'Select task',
  group: 'Task list',
  handler: () => {
    if (overlayOpen() || !list.active) return
    list.keyboard = true
    list.selection = list.selection.includes(list.active)
      ? list.selection.filter((v) => v !== list.active)
      : [...list.selection, list.active]
  },
})
useKeyboardShortcut({
  combo: 'Escape',
  description: 'Clear selection',
  group: 'Task list',
  preventDefault: false,
  handler: () => {
    if (!overlayOpen()) list.selection = []
  },
})

// Keep the active row in view as it moves, and when a new task lands.
watch(
  () => list.active,
  async (id) => {
    await nextTick()
    document
      .querySelector(`[data-task="${id}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  },
)

// The active fill belongs to the keyboard: a click anywhere, or the mouse
// moving, hands the rows back to plain hover. J/K bring it back.
const release = () => (list.keyboard = false)
const onPointerMove = (e) => {
  if (e.movementX || e.movementY) release()
}
onMounted(() => {
  window.addEventListener('pointerdown', release, true)
  window.addEventListener('pointermove', onPointerMove, true)
  // Back from a task: bring the remembered row into view.
  nextTick(() =>
    document
      .querySelector(`[data-task="${list.active}"]`)
      ?.scrollIntoView({ block: 'nearest' }),
  )
})
onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', release, true)
  window.removeEventListener('pointermove', onPointerMove, true)
})

// A filter that hides a selected row also drops it from the selection, so the
// count in the bar never includes tasks you can't see.
watch(
  () => taskRows.value.map((r) => r.id).join(),
  () => {
    const visible = new Set(taskRows.value.map((r) => String(r.id)))
    const kept = list.selection.filter((v) => visible.has(v))
    if (kept.length !== list.selection.length) list.selection = kept
  },
)
</script>

<template>
  <PageHeaderMobile v-if="phone && !list.selection.length" :title="list.view">
    <template #suffix>
      <Button
        variant="ghost"
        icon="lucide-square-pen"
        label="New task"
        @click="newOpen = true"
      />
    </template>
  </PageHeaderMobile>
  <PageHeader v-else-if="!phone">
    <Breadcrumbs :items="[{ label: list.view }]" />
    <div class="flex items-center gap-2">
      <Button
        variant="solid"
        theme="gray"
        icon-left="lucide-plus"
        label="New task"
        @click="newOpen = true"
      />
    </div>
  </PageHeader>

  <div class="mx-auto w-full max-w-[1150px] px-3 pb-24 sm:px-5">
    <TaskListToolbar />
    <div class="mt-4">
      <TaskListEmpty v-if="emptyKind" :kind="emptyKind" @new="newOpen = true" />
      <slot v-else />
    </div>
  </div>

  <TaskSelectionBar />
  <TaskNewDialog v-model:open="newOpen" />
</template>
