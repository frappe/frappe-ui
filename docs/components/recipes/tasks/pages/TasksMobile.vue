<script setup>
import { computed, h, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Avatar,
  MobileNav,
  MobileNavItem,
  MobileShell,
  useKeyboardShortcut,
} from 'frappe-ui'
import PhoneOptionSheet from '../../shell/PhoneOptionSheet.vue'
import SidebarFooter from '../../shell/SidebarFooter.vue'
import { providePhone } from '../../shell/phone'
import TaskDetail from '../components/TaskDetail.vue'
import TaskListDue from '../components/TaskListDue.vue'
import TaskSearch from '../components/TaskSearch.vue'
import { list, projects, seedList, tasks } from '../lib/tasks'
import { taskSettings } from '../lib/taskSettings'

// The phone's Tasks: the new list and the new task page, in a tab bar. A row pushes the task's
// page with Back in the header and no tab bar. Projects opens as a sheet, and the account,
// settings and sign-out sit behind You. `/tasks/:id` renders this same page with the task
// in place of the list.
defineProps({ id: { type: String, default: '' } })
providePhone()
const router = useRouter()
seedList(useRoute().query)

const MY_TASKS = 'My tasks'
const inProjectView = computed(() => list.view !== MY_TASKS)
function openView(view) {
  list.view = view
  router.push('/')
}

const projectsOpen = ref(false)
const searchOpen = ref(false)
const youOpen = ref(false)
const openCount = (project) =>
  tasks.filter(
    (t) => t.project === project && !['Done', 'Canceled'].includes(t.status),
  ).length
const projectOptions = computed(() => [
  {
    group: 'Projects',
    hideLabel: true,
    options: projects.map((project) => ({
      label: project.name,
      icon: project.icon,
      selected: list.view === project.name,
      slots: {
        suffix: () =>
          h(
            'span',
            { class: 'text-sm text-ink-gray-5' },
            String(openCount(project.name)),
          ),
      },
      onClick: () => openView(project.name),
    })),
  },
])

const user = computed(() => {
  const name = list.viewer || 'You'
  return { name, email: `${name.split(' ')[0].toLowerCase()}@halcyon.example` }
})

// Search is Mod+K here too, for a keyboard on a tablet.
useKeyboardShortcut({
  combo: 'Mod+K',
  description: 'Search',
  allowInInput: true,
  allowInDialog: true,
  handler: () => (searchOpen.value = !searchOpen.value),
})
</script>

<template>
  <MobileShell>
    <div v-if="id" class="flex h-full flex-col">
      <TaskDetail :task-id="Number(id)" />
    </div>
    <TaskListDue v-else />

    <PhoneOptionSheet
      v-model:open="projectsOpen"
      title="Projects"
      :options="projectOptions"
    />
    <SidebarFooter
      v-model:you-open="youOpen"
      phone
      :user="user"
      :app="taskSettings"
      :shortcuts="false"
    />
    <TaskSearch v-model:open="searchOpen" @project="openView" />

    <template v-if="!id" #nav>
      <MobileNav>
        <MobileNavItem label="Inbox" icon="lucide-inbox" :active="false" />
        <MobileNavItem
          label="My tasks"
          icon="lucide-list-todo"
          :active="!inProjectView"
          @click="openView(MY_TASKS)"
        />
        <MobileNavItem
          label="Projects"
          icon="lucide-folder-kanban"
          :active="inProjectView || projectsOpen"
          @click="projectsOpen = true"
        />
        <MobileNavItem
          label="Search"
          icon="lucide-search"
          :active="false"
          @click="searchOpen = true"
        />
        <MobileNavItem label="You" :active="youOpen" @click="youOpen = true">
          <template #default="{ active }">
            <Avatar
              :label="user.name"
              size="md"
              :class="active ? 'ring-2 ring-outline-gray-4' : ''"
            />
          </template>
        </MobileNavItem>
      </MobileNav>
    </template>
  </MobileShell>
</template>
