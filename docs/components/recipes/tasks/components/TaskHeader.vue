<script setup>
import { computed } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { useRouter } from 'vue-router'
import {
  Breadcrumbs,
  Button,
  dialog,
  Dropdown,
  KeyboardShortcut,
  PageHeader,
  PageHeaderMobile,
  toast,
  Tooltip,
  useKeyboardShortcut,
} from 'frappe-ui'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import { usePhone } from '../../shell/phone'
import { list, navIds, removeTask, taskById, tasks } from '../lib/tasks'

// The header every variant of the task page shares: where you are, the way to
// the neighbouring tasks, and the task-level actions.
const props = defineProps({ task: { type: Object, required: true } })
const router = useRouter()

// Prev/next walk the list you came from, in its order and with its filters.
// A task the list doesn't show (opened from a link) falls back to every task.
const ids = computed(() =>
  navIds.value.includes(props.task.id) ? navIds.value : tasks.map((t) => t.id),
)
const index = computed(() => ids.value.indexOf(props.task.id))
const previous = computed(() => taskById(ids.value[index.value - 1]))
const next = computed(() => taskById(ids.value[index.value + 1]))

// Where you came from sets the trail. From a My tasks row it is My tasks, the
// task's project, then the id; from a project view, from search or from a link
// there is no My tasks crumb. Each crumb opens its own list view with the
// filters and remembered row the list had, as Esc does. On a phone the middle
// crumb goes first, so the task id is never clipped.
const narrow = useMediaQuery('(max-width: 639px)')
const phone = usePhone()
const fromMyTasks = computed(
  () => list.origin === 'list' && list.view === 'My tasks',
)
function showList(view) {
  list.view = view
  list.keyboard = true
}
const crumbs = computed(() => {
  const trail = []
  if (fromMyTasks.value)
    trail.push({
      label: 'My tasks',
      route: '/',
      onClick: () => showList('My tasks'),
    })
  if (!(narrow.value && fromMyTasks.value))
    trail.push({
      label: props.task.project,
      route: '/',
      onClick: () => showList(props.task.project),
    })
  trail.push({ label: `#${props.task.id}` })
  return trail
})

const goToList = () => router.push('/')
function backToList() {
  list.keyboard = true
  goToList()
}
const goTo = (task) => task && router.push(`/tasks/${task.id}`)

useKeyboardShortcut({
  combo: 'J',
  description: 'Next task',
  group: 'Task',
  handler: () => goTo(next.value),
})
useKeyboardShortcut({
  combo: 'K',
  description: 'Previous task',
  group: 'Task',
  handler: () => goTo(previous.value),
})
useKeyboardShortcut({
  combo: 'Escape',
  description: 'Back to the list',
  group: 'Task',
  preventDefault: false,
  handler: () => {
    // Esc closes an open menu, picker or dialog first.
    if (
      document.querySelector('[role="menu"], [role="listbox"], [role="dialog"]')
    )
      return
    list.keyboard = true
    goToList()
  },
})

async function copyLink() {
  try {
    await navigator.clipboard.writeText(window.location.href)
  } catch {
    // The toast still confirms: the link is in the address bar.
  }
  toast.success('Link copied')
}

function archive() {
  const { id } = props.task
  goToList()
  removeTask(id)
  toast.success('Task archived')
}

function confirmDelete() {
  const { id } = props.task
  dialog.danger({
    title: `Delete task #${id}?`,
    message: "It's removed for everyone. This can't be undone.",
    confirmLabel: 'Delete task',
    onConfirm: () => {
      goToList()
      removeTask(id)
      toast.success('Task deleted')
    },
  })
}

const menu = [
  { label: 'Archive task', icon: 'lucide-archive', onClick: archive },
  {
    label: 'Delete task',
    icon: 'lucide-trash-2',
    theme: 'red',
    onClick: confirmDelete,
  },
]
const phoneMenu = [
  { label: 'Copy link', icon: 'lucide-link', onClick: copyLink },
  ...menu,
]
</script>

<template>
  <!-- On a phone: back to the list, the id, and the actions in one menu. Previous and next are
       desktop-only, like J and K; Copy link joins the menu. -->
  <PageHeaderMobile v-if="phone" :title="`#${task.id}`">
    <template #prefix>
      <Button
        variant="ghost"
        icon="lucide-chevron-left"
        label="Back to tasks"
        @click="backToList"
      />
    </template>
    <template #suffix>
      <PhoneDropdown :options="phoneMenu" title="Task">
        <Button
          variant="ghost"
          icon="lucide-ellipsis"
          aria-label="More actions"
        />
      </PhoneDropdown>
    </template>
  </PageHeaderMobile>
  <PageHeader v-else>
    <div class="min-w-0 flex-1">
      <Breadcrumbs :items="crumbs" />
    </div>
    <div class="flex shrink-0 items-center gap-1">
      <span class="hidden pr-1 text-sm tabular-nums text-ink-gray-5 sm:inline">
        {{ index + 1 }} of {{ ids.length }}
      </span>
      <Tooltip>
        <Button
          variant="ghost"
          icon="lucide-chevron-up"
          aria-label="Previous task"
          :disabled="!previous"
          @click="goTo(previous)"
        />
        <template #content>
          <span class="flex items-center gap-2">
            Previous task
            <KeyboardShortcut combo="K" />
          </span>
        </template>
      </Tooltip>
      <Tooltip>
        <Button
          variant="ghost"
          icon="lucide-chevron-down"
          aria-label="Next task"
          :disabled="!next"
          @click="goTo(next)"
        />
        <template #content>
          <span class="flex items-center gap-2">
            Next task
            <KeyboardShortcut combo="J" />
          </span>
        </template>
      </Tooltip>
      <Tooltip text="Copy link">
        <Button
          variant="ghost"
          icon="lucide-link"
          aria-label="Copy link"
          @click="copyLink"
        />
      </Tooltip>
      <Dropdown :options="menu" align="end">
        <Button
          variant="ghost"
          icon="lucide-ellipsis"
          aria-label="More actions"
        />
      </Dropdown>
    </div>
  </PageHeader>
</template>
