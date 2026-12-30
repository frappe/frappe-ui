<script setup>
import { computed, h } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import PriorityIcon from './PriorityIcon.vue'
import { assigneeOptions } from '../lib/assigneeOptions'
import { Avatar, Badge, Button, MultiSelect } from 'frappe-ui'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import {
  assignTo,
  imageOf,
  priorities,
  setPriority,
  setStatus,
  setTeam,
  statusDot,
  statusIcon,
  statuses,
  tagOptions,
  teamIcon,
  teams,
  types,
} from '../lib/tickets'

// One editable property of a ticket: a button that opens its picker, filling
// its row. An empty value reads as the action that fills it. Tags are the
// exception: badges of their own with the picker beside them.
const props = defineProps({
  ticket: { type: Object, required: true },
  field: { type: String, required: true },
})

// frappe-ui gap: a Button always centres its content, and there is no prop to
// left-align it. `[button&]:` out-ranks the Button's own `justify-center`
// without !important. This is the one place the recipe does it; every property
// button takes `fit`.
const fit = 'w-full [button&]:justify-start'
const muted = 'text-ink-gray-5'
// 40px to tap on a phone, 28px beside a mouse.
const narrow = useMediaQuery('(max-width: 639px)')
const size = computed(() => (narrow.value ? 'lg' : 'sm'))

const statusOptions = computed(() =>
  statuses.map((status) => ({
    label: status,
    icon: statusIcon[status],
    selected: props.ticket.status === status,
    onClick: () => setStatus(props.ticket, status),
  })),
)
const priorityOptions = computed(() =>
  priorities.map((priority) => ({
    label: priority,
    icon: () => h(PriorityIcon, { level: priority }),
    selected: props.ticket.priority === priority,
    onClick: () => setPriority(props.ticket, priority),
  })),
)
const teamOptions = computed(() =>
  teams.map((team) => ({
    label: team,
    icon: teamIcon[team],
    selected: props.ticket.team === team,
    onClick: () => setTeam(props.ticket, team),
  })),
)
const typeOptions = computed(() =>
  types.map((type) => ({
    label: type,
    selected: props.ticket.type === type,
    onClick: () => (props.ticket.type = type),
  })),
)
const assigneeChoices = computed(() =>
  assigneeOptions({
    selected: props.ticket.assignee,
    onPick: (name) => assignTo(props.ticket, name),
  }),
)
const tagChoices = tagOptions.map((tag) => ({ label: tag, value: tag }))
</script>

<template>
  <PhoneDropdown v-if="field === 'status'" :options="statusOptions">
    <Button
      variant="ghost"
      :size="size"
      :class="fit"
      :aria-label="`Status: ${ticket.status}`"
    >
      <template #prefix>
        <span
          class="mx-1 size-2 rounded-full"
          :class="statusDot[ticket.status]"
          aria-hidden="true"
        />
      </template>
      {{ ticket.status }}
    </Button>
  </PhoneDropdown>

  <PhoneDropdown v-else-if="field === 'priority'" :options="priorityOptions">
    <Button
      variant="ghost"
      :size="size"
      :class="fit"
      :aria-label="`Priority: ${ticket.priority}`"
    >
      <template #prefix>
        <PriorityIcon :level="ticket.priority" />
      </template>
      {{ ticket.priority }}
    </Button>
  </PhoneDropdown>

  <PhoneDropdown v-else-if="field === 'team'" :options="teamOptions">
    <Button
      variant="ghost"
      :size="size"
      :class="fit"
      :aria-label="`Team: ${ticket.team}`"
    >
      <template #prefix>
        <span
          class="size-4 text-ink-gray-6"
          :class="teamIcon[ticket.team]"
          aria-hidden="true"
        />
      </template>
      {{ ticket.team }}
    </Button>
  </PhoneDropdown>

  <PhoneDropdown v-else-if="field === 'type'" :options="typeOptions">
    <Button
      variant="ghost"
      :size="size"
      :class="fit"
      :aria-label="`Type: ${ticket.type}`"
    >
      <template #prefix>
        <span class="lucide-shapes size-4 text-ink-gray-6" aria-hidden="true" />
      </template>
      {{ ticket.type }}
    </Button>
  </PhoneDropdown>

  <PhoneDropdown v-else-if="field === 'assignee'" :options="assigneeChoices">
    <Button
      variant="ghost"
      :size="size"
      :class="fit"
      :aria-label="`Assignee: ${ticket.assignee || 'none'}`"
    >
      <template #prefix>
        <Avatar
          v-if="ticket.assignee"
          :image="imageOf(ticket.assignee)"
          :label="ticket.assignee"
          size="xs"
        />
        <span
          v-else
          class="lucide-user-plus size-4 text-ink-gray-5"
          aria-hidden="true"
        />
      </template>
      <span v-if="ticket.assignee" class="truncate">{{ ticket.assignee }}</span>
      <span v-else :class="muted">Assign</span>
    </Button>
  </PhoneDropdown>

  <div
    v-else-if="field === 'tags'"
    class="flex flex-wrap items-center gap-1 pl-2"
  >
    <Badge
      v-for="tag in ticket.tags"
      :key="tag"
      :label="tag"
      variant="subtle"
    />
    <MultiSelect
      v-model="ticket.tags"
      :options="tagChoices"
      placeholder="Search tags"
    >
      <template #trigger>
        <Button variant="ghost" :size="size" aria-label="Add tag">
          <template #prefix>
            <span
              class="size-4 text-ink-gray-5"
              :class="ticket.tags.length ? 'lucide-plus' : 'lucide-tag'"
              aria-hidden="true"
            />
          </template>
          <span :class="muted">Add tag</span>
        </Button>
      </template>
    </MultiSelect>
  </div>
</template>
