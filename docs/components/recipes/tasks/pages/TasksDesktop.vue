<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Badge,
  Button,
  DesktopShell,
  KeyboardShortcut,
  ScrollArea,
  Sidebar,
  SidebarHeader,
  SidebarItem,
  SidebarLabel,
  useKeyboardShortcut,
} from 'frappe-ui'
import TaskDetail from '../components/TaskDetail.vue'
import TaskListDue from '../components/TaskListDue.vue'
import TaskSearch from '../components/TaskSearch.vue'
import SidebarEdgeToggle from '../../shell/SidebarEdgeToggle.vue'
import SidebarFooter from '../../shell/SidebarFooter.vue'
import { list, projects, seedList, tasks } from '../lib/tasks'

// `/tasks/:id` renders this same page with the detail in place of the list, so
// the sidebar stays put.
defineProps({ id: { type: String, default: '' } })
const router = useRouter()

// A link such as `/#/?scope=created&priority=High` opens the list already
// filtered.
seedList(useRoute().query)

// The sidebar switches between the "My tasks" view and one project's tasks.
const MY_TASKS = 'My tasks'
// null follows the screen: the sidebar collapses on a phone by itself, and the
// edge line sets it by hand.
const collapsed = ref(null)
// The view lives in the shared list state, so the detail breadcrumbs can set it.
const activeView = computed(() => list.view)
function openView(view) {
  list.view = view
  router.push('/')
}

// The workspace menu holds workspace actions. Settings, Theme and Log out live
// in the sidebar's foot.
const workspaceMenu = [{ label: 'Invite members', icon: 'lucide-user-plus' }]

// The sidebar's foot. Tasks already has an Inbox above, so the foot is the gear
// and the account only. The account is whoever the list is viewed as.
const user = computed(() => {
  const name = list.viewer || 'You'
  return { name, email: `${name.split(' ')[0].toLowerCase()}@halcyon.example` }
})
const taskSettings = {
  group: 'Workspace',
  label: 'Tasks',
  icon: 'lucide-list-todo',
  title: 'Tasks',
  rows: [
    {
      title: 'Default view',
      description: 'What the sidebar opens on.',
      value: 'My tasks',
      options: [
        { label: 'My tasks', value: 'My tasks' },
        { label: 'Last project', value: 'Last project' },
      ],
    },
    {
      title: 'Show completed tasks',
      description: 'Keep done and canceled tasks in the list.',
      value: false,
    },
    {
      title: 'Due date reminders',
      description: 'Email a reminder the morning a task is due.',
      value: true,
    },
  ],
}

// Search opens from the sidebar item or with Cmd/Ctrl+K, even while typing.
const searchOpen = ref(false)
useKeyboardShortcut({
  combo: 'Mod+K',
  description: 'Search',
  allowInInput: true,
  allowInDialog: true,
  handler: () => (searchOpen.value = !searchOpen.value),
})

const openCount = (project) =>
  tasks.filter(
    (t) => t.project === project && !['Done', 'Canceled'].includes(t.status),
  ).length
</script>

<template>
  <div class="h-screen w-full bg-surface-base text-ink-gray-9">
    <!-- The list scrolls inside the shell; the detail owns its own scroll
         regions, so it gets the fixed-height pane. -->
    <DesktopShell :scroll="!id">
      <template #sidebar>
        <Sidebar
          v-model:collapsed="collapsed"
          width="14rem"
          class="relative border-r"
        >
          <SidebarHeader
            title="Halcyon Studio"
            subtitle="Workspace"
            logo="https://api.dicebear.com/10.x/disco/svg?seed=Halcyon"
            :menu-items="workspaceMenu"
          />

          <ScrollArea class="min-h-0 flex-1" viewport-class="px-2 pt-0.5 pb-10">
            <div class="space-y-0.5">
              <SidebarItem @click="searchOpen = true">
                <template #prefix>
                  <span class="lucide-search size-4" aria-hidden="true" />
                </template>
                <span class="flex-1 truncate text-sm">Search</span>
                <template #suffix>
                  <KeyboardShortcut combo="Mod+K" class="mr-1" />
                </template>
              </SidebarItem>
              <SidebarItem>
                <template #prefix>
                  <span class="lucide-inbox size-4" aria-hidden="true" />
                </template>
                <span class="flex-1 truncate text-sm">Inbox</span>
                <template #suffix>
                  <span class="mr-1 text-xs text-ink-gray-5">4</span>
                </template>
              </SidebarItem>
              <SidebarItem
                :active="activeView === MY_TASKS"
                @click="openView(MY_TASKS)"
              >
                <template #prefix>
                  <span class="lucide-list-todo size-4" aria-hidden="true" />
                </template>
                <span class="flex-1 truncate text-sm">My tasks</span>
              </SidebarItem>
            </div>

            <div class="mt-4 flex h-7 items-center justify-between">
              <SidebarLabel>Projects</SidebarLabel>
              <Button
                v-if="!collapsed"
                variant="ghost"
                size="sm"
                icon="lucide-plus text-ink-gray-5"
                label="New project"
              />
            </div>
            <div class="mt-0.5 space-y-0.5">
              <SidebarItem
                v-for="project in projects"
                :key="project.name"
                :active="activeView === project.name"
                @click="openView(project.name)"
              >
                <template #prefix>
                  <span
                    :class="project.icon"
                    class="size-4"
                    aria-hidden="true"
                  />
                </template>
                <span class="flex-1 truncate text-sm">{{ project.name }}</span>
                <template #suffix>
                  <Badge
                    v-if="openCount(project.name)"
                    variant="ghost"
                    :label="String(openCount(project.name))"
                  />
                </template>
              </SidebarItem>
            </div>
          </ScrollArea>

          <SidebarFooter :user="user" :app="taskSettings" />

          <SidebarEdgeToggle />
        </Sidebar>
      </template>

      <TaskListDue v-if="!id" />
      <TaskDetail v-else :task-id="Number(id)" />
    </DesktopShell>
    <TaskSearch v-model:open="searchOpen" @project="openView" />
  </div>
</template>
