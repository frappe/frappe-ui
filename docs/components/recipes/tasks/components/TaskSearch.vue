<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { Dialog, KeyboardShortcut, TextInput } from 'frappe-ui'
import { List, ListCell, ListRow } from 'frappe-ui/list'
import { useOpenTask } from '../lib/openTask'
import { dueInfo, list, projects, statusIcon, tasks } from '../lib/tasks'

// Search palette: find a task by title or id, or jump to a project. A bare
// Dialog with a TextInput and the List family, so the rows line up with the
// task list's own columns.
const open = defineModel('open', { type: Boolean, default: false })
const taskColumns = ['1rem', '3rem', 'minmax(0,1fr)', 'auto']
const projectColumns = ['1rem', 'minmax(0,1fr)']
const emit = defineEmits(['project'])
const openTask = useOpenTask('search')

const query = ref('')
const active = ref(0)
const results = ref(null)

const visible = computed(() =>
  tasks.filter((t) => !t.audience || t.audience.includes(list.viewer)),
)
const projectItems = (names) =>
  names.map((name) => ({
    kind: 'project',
    key: `project-${name}`,
    name,
    icon: projects.find((p) => p.name === name)?.icon,
  }))
const taskItems = (found) =>
  found.map((task) => ({ kind: 'task', key: `task-${task.id}`, task }))

const sections = computed(() => {
  const q = query.value.trim().toLowerCase().replace(/^#/, '')
  let groups
  if (!q) {
    const recent = list.recent
      .map((id) => visible.value.find((t) => t.id === id))
      .filter(Boolean)
    const found = (recent.length ? recent : visible.value).slice(0, 5)
    groups = [
      { label: 'Recent', items: taskItems(found) },
      { label: 'Projects', items: projectItems(projects.map((p) => p.name)) },
    ]
  } else {
    const found = visible.value
      .filter(
        (t) => t.title.toLowerCase().includes(q) || String(t.id).includes(q),
      )
      .slice(0, 8)
    const named = projects
      .map((p) => p.name)
      .filter((n) => n.toLowerCase().includes(q))
    groups = [
      { label: 'Tasks', items: taskItems(found) },
      { label: 'Projects', items: projectItems(named) },
    ]
  }
  let index = 0
  return groups
    .filter((g) => g.items.length)
    .map((g) => ({
      ...g,
      items: g.items.map((item) => ({ ...item, index: index++ })),
    }))
})
const flat = computed(() => sections.value.flatMap((s) => s.items))

watch(open, (isOpen) => {
  if (!isOpen) return
  query.value = ''
  active.value = 0
})
watch(query, () => (active.value = 0))

function choose(item) {
  if (!item) return
  open.value = false
  if (item.kind === 'task') openTask(item.task)
  else emit('project', item.name)
}
async function move(delta) {
  if (!flat.value.length) return
  active.value = (active.value + delta + flat.value.length) % flat.value.length
  await nextTick()
  results.value
    ?.querySelector('[data-active="true"]')
    ?.scrollIntoView({ block: 'nearest' })
}
</script>

<template>
  <Dialog v-model:open="open" size="lg" bare>
    <Dialog.Title as-child>
      <h2 class="sr-only">Search</h2>
    </Dialog.Title>

    <div
      class="flex flex-col"
      @keydown.down.prevent="move(1)"
      @keydown.up.prevent="move(-1)"
      @keydown.enter.prevent="choose(flat[active])"
    >
      <div class="p-2">
        <TextInput
          v-model="query"
          size="md"
          placeholder="Search tasks and projects"
          autofocus
        >
          <template #prefix>
            <span
              class="lucide-search size-4 text-ink-gray-5"
              aria-hidden="true"
            />
          </template>
        </TextInput>
      </div>

      <div ref="results" class="max-h-96 overflow-y-auto px-2 pb-2">
        <p
          v-if="!flat.length"
          class="px-3 py-8 text-center text-p-sm text-ink-gray-5"
        >
          No tasks or projects match "{{ query.trim() }}"
        </p>
        <section v-for="section in sections" :key="section.label">
          <h3 class="px-3 pt-2 pb-1 text-sm text-ink-gray-5">
            {{ section.label }}
          </h3>
          <List
            :columns="
              section.items[0].kind === 'task' ? taskColumns : projectColumns
            "
            class="list-gap-3"
          >
            <ListRow
              v-for="item in section.items"
              :key="item.key"
              class="h-9 rounded-4"
              :class="item.index === active && 'bg-surface-gray-2'"
              :data-active="item.index === active"
              @mouseenter="active = item.index"
              @click="choose(item)"
            >
              <template v-if="item.kind === 'task'">
                <ListCell>
                  <span
                    class="size-4 text-ink-gray-6"
                    :class="statusIcon[item.task.status]"
                    aria-hidden="true"
                  />
                </ListCell>
                <ListCell>
                  <span class="text-sm tabular-nums text-ink-gray-4">
                    #{{ item.task.id }}
                  </span>
                </ListCell>
                <ListCell>
                  <span class="truncate text-base text-ink-gray-8">
                    {{ item.task.title }}
                  </span>
                </ListCell>
                <ListCell class="justify-end">
                  <span class="text-sm text-ink-gray-5">
                    {{ dueInfo(item.task.due, item.task.status)?.short }}
                  </span>
                </ListCell>
              </template>
              <template v-else>
                <ListCell>
                  <span
                    class="size-4 text-ink-gray-6"
                    :class="item.icon"
                    aria-hidden="true"
                  />
                </ListCell>
                <ListCell>
                  <span class="truncate text-base text-ink-gray-8">
                    {{ item.name }}
                  </span>
                </ListCell>
              </template>
            </ListRow>
          </List>
        </section>
      </div>

      <div
        class="flex items-center gap-4 border-t border-outline-elevation-2 px-4 py-2 text-p-xs text-ink-gray-5"
      >
        <span class="flex items-center gap-1.5">
          <KeyboardShortcut combo="ArrowUp" bg />
          <KeyboardShortcut combo="ArrowDown" bg />
          Navigate
        </span>
        <span class="flex items-center gap-1.5">
          <KeyboardShortcut combo="Enter" bg />
          Open
        </span>
        <span class="ml-auto flex items-center gap-1.5">
          <KeyboardShortcut combo="Escape" bg />
          Close
        </span>
      </div>
    </div>
  </Dialog>
</template>
