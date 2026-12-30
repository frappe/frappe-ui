<script setup>
import { computed, ref } from 'vue'
import {
  Button,
  KeyboardShortcut,
  PageHeaderMobile,
  toast,
  Tooltip,
} from 'frappe-ui'
import PhoneOptionSheet from '../../shell/PhoneOptionSheet.vue'
import { usePhone } from '../../shell/phone'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import { assigneeOptions } from '../lib/assigneeOptions'
import {
  assignAll,
  list,
  setStatusOf,
  statusIcon,
  statuses,
} from '../lib/tickets'

// Floats at the bottom centre while rows are selected: how many, the bulk
// actions and a way to let go. elevation-2 with a shadow, and no outline.
const count = computed(() => list.selection.length)
const noun = (n) => (n === 1 ? '1 ticket' : `${n} tickets`)

const statusOptions = statuses.map((status) => ({
  label: status,
  icon: statusIcon[status],
  onClick: () => {
    const n = count.value
    setStatusOf(list.selection, status)
    toast.success(`${noun(n)} set to ${status}`)
  },
}))
const assignOptions = assigneeOptions({
  selected: null,
  onPick: (name) => {
    const n = count.value
    assignAll(list.selection, name)
    toast.success(
      name ? `${noun(n)} assigned to ${name}` : `${noun(n)} unassigned`,
    )
  },
})

// On a phone the header becomes the selection: a Cancel, the count, and one menu holding the
// bulk actions.
const phone = usePhone()
const menuOpen = ref(false)
const phoneOptions = computed(() => [
  { group: 'Assign to', options: assignOptions },
  { group: 'Set status', options: statusOptions },
  {
    group: 'Close',
    hideLabel: true,
    options: [
      {
        label: 'Close tickets',
        icon: 'lucide-circle-x',
        onClick: closeSelected,
      },
    ],
  },
])

function closeSelected() {
  const n = count.value
  setStatusOf(list.selection, 'Closed')
  list.selection = []
  toast.success(`${noun(n)} closed`)
}
</script>

<template>
  <template v-if="phone">
    <PageHeaderMobile v-if="count" :title="`${count} selected`">
      <template #prefix>
        <Button
          variant="ghost"
          icon="lucide-x"
          label="Cancel selection"
          @click="list.selection = []"
        />
      </template>
      <template #suffix>
        <Button
          variant="ghost"
          icon="lucide-ellipsis"
          label="Selection actions"
          @click="menuOpen = true"
        />
      </template>
    </PageHeaderMobile>
    <PhoneOptionSheet
      v-model:open="menuOpen"
      :title="`${count} selected`"
      :options="phoneOptions"
    />
  </template>
  <Transition
    v-else
    enter-active-class="transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none"
    leave-active-class="transition-[opacity,transform] duration-100 ease-out motion-reduce:transition-none"
    enter-from-class="translate-y-2 opacity-0"
    leave-to-class="translate-y-2 opacity-0"
  >
    <div
      v-if="count"
      class="pointer-events-none fixed inset-x-0 bottom-6 max-sm:bottom-20 flex justify-center px-3 sm:pl-56"
    >
      <div
        role="toolbar"
        aria-label="Selected tickets"
        class="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-6 bg-surface-elevation-2 p-1 shadow-xl"
      >
        <span
          class="shrink-0 px-3 text-base-medium tabular-nums text-ink-gray-8"
        >
          {{ count }} selected
        </span>
        <PhoneDropdown :options="assignOptions" side="top">
          <Button variant="ghost" icon-left="lucide-user-plus" label="Assign" />
        </PhoneDropdown>
        <PhoneDropdown :options="statusOptions" side="top">
          <Button
            variant="ghost"
            icon-left="lucide-circle-dot"
            label="Set status"
          />
        </PhoneDropdown>
        <Button
          variant="ghost"
          icon-left="lucide-circle-x"
          label="Close"
          @click="closeSelected"
        />
        <Tooltip>
          <Button
            variant="ghost"
            icon="lucide-x"
            aria-label="Clear selection"
            @click="list.selection = []"
          />
          <template #content>
            <span class="flex items-center gap-2">
              Clear selection <KeyboardShortcut combo="Esc" />
            </span>
          </template>
        </Tooltip>
      </div>
    </div>
  </Transition>
</template>
