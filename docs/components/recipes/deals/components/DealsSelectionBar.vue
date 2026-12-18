<script setup>
import { computed } from 'vue'
import {
  Button,
  KeyboardShortcut,
  PageHeaderMobile,
  toast,
  Tooltip,
  useKeyboardShortcut,
} from 'frappe-ui'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import { usePhone } from '../../shell/phone'
import {
  list,
  ownerKeys,
  owners,
  setOwnerOf,
  setStatusOf,
  statusIcon,
  statuses,
} from '../lib/deals'

// Floats at the bottom centre while rows are selected: how many, the bulk
// actions and a way to let go. elevation-2 with a shadow, and no outline.
const count = computed(() => list.selection.length)
const noun = (n) => (n === 1 ? '1 deal' : `${n} deals`)

const statusOptions = statuses.map((status) => ({
  label: status,
  icon: statusIcon[status],
  onClick: () => {
    const n = count.value
    setStatusOf(list.selection, status)
    toast.success(`${noun(n)} set to ${status}`)
  },
}))
const ownerOptions = ownerKeys.map((key) => ({
  label: owners[key].name,
  onClick: () => {
    const n = count.value
    setOwnerOf(list.selection, key)
    toast.success(`${noun(n)} assigned to ${owners[key].name}`)
  },
}))

// On a phone the header becomes the selection: a Cancel, the count and the two bulk actions.
const phone = usePhone()

useKeyboardShortcut({
  combo: 'Escape',
  description: 'Clear selection',
  group: 'Deal list',
  preventDefault: false,
  handler: () => {
    if (
      !document.querySelector(
        '[role="dialog"], [role="menu"], [role="listbox"]',
      )
    )
      list.selection = []
  },
})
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
        <div class="flex items-center">
          <PhoneDropdown :options="ownerOptions" title="Assign to">
            <Button variant="ghost" icon="lucide-user-plus" label="Assign" />
          </PhoneDropdown>
          <PhoneDropdown :options="statusOptions" title="Set status">
            <Button
              variant="ghost"
              icon="lucide-circle-dot"
              label="Set status"
            />
          </PhoneDropdown>
        </div>
      </template>
    </PageHeaderMobile>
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
      class="pointer-events-none fixed inset-x-0 bottom-6 flex justify-center px-3 sm:pl-56"
    >
      <div
        role="toolbar"
        aria-label="Selected deals"
        class="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-6 bg-surface-elevation-2 p-1 shadow-xl"
      >
        <span
          class="shrink-0 px-3 text-base-medium tabular-nums text-ink-gray-8"
        >
          {{ count }} selected
        </span>
        <PhoneDropdown :options="ownerOptions" side="top">
          <Button variant="ghost" icon-left="lucide-user-plus" label="Assign" />
        </PhoneDropdown>
        <PhoneDropdown :options="statusOptions" side="top">
          <Button
            variant="ghost"
            icon-left="lucide-circle-dot"
            label="Set status"
          />
        </PhoneDropdown>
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
