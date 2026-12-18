<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  Button,
  DatePicker,
  Dialog,
  FormControl,
  Password,
  Select,
  Switch,
  TextInput,
  toast,
} from 'frappe-ui'
import { grants } from '../state'
import { ROLE_LABELS, type DriveNode } from '../lib/files'

const props = defineProps<{ node: DriveNode | null }>()
const open = defineModel<boolean>('open', { required: true })

const role = ref(10)
const expiry = ref('')
const protectedLink = ref(false)
const password = ref('')
const created = ref<string | null>(null)
const error = ref<string>()

watch(open, (isOpen) => {
  if (!isOpen) return
  role.value = 10
  expiry.value = ''
  protectedLink.value = false
  password.value = ''
  created.value = null
  error.value = undefined
})

const roles = computed(() =>
  [10, 20, ...(props.node?.kind === 'folder' ? [30] : []), 40].map((value) => ({
    label: ROLE_LABELS[value],
    value,
  })),
)

function create() {
  if (!props.node) return
  if (protectedLink.value && !password.value) {
    error.value = 'Enter a password.'
    return
  }
  const list = grants.value[props.node.id] ?? (grants.value[props.node.id] = [])
  const n = list.filter((g) => g.principal.startsWith('link:')).length + 1
  list.push({
    principal: `link:${n}`,
    role: role.value,
    expires: expiry.value || undefined,
    password: protectedLink.value,
  })
  created.value = `https://files.example.com/s/${props.node.id}-${n}`
}
async function copy() {
  try {
    await navigator.clipboard?.writeText(created.value ?? '')
  } catch {}
  toast.success('Link copied')
}
</script>

<template>
  <Dialog
    v-model:open="open"
    :title="created ? 'Link created' : 'Create share link'"
    size="md"
  >
    <div v-if="created" class="space-y-4">
      <p class="text-p-base text-ink-gray-7">
        Anyone with this link can access this item.
      </p>
      <TextInput :model-value="created" readonly aria-label="Share link" />
    </div>
    <form
      v-else
      id="share-link"
      class="space-y-4"
      novalidate
      @submit.prevent="create"
    >
      <p class="text-p-base text-ink-gray-7">
        Anyone with this link can access this item.
      </p>
      <FormControl label="Access">
        <Select v-model="role" :options="roles" />
      </FormControl>
      <FormControl label="Expiry date">
        <DatePicker v-model="expiry" placeholder="No expiry date" />
      </FormControl>
      <Switch v-model="protectedLink" label="Password protected" />
      <FormControl v-if="protectedLink" label="Password" :error="error">
        <Password v-model="password" @update:model-value="error = undefined" />
      </FormControl>
    </form>
    <template #actions>
      <div v-if="created" class="flex justify-end gap-2">
        <Button label="Done" @click="open = false" />
        <Button variant="solid" theme="gray" label="Copy link" @click="copy" />
      </div>
      <div v-else class="flex justify-end gap-2">
        <Button label="Cancel" @click="open = false" />
        <Button
          type="submit"
          form="share-link"
          variant="solid"
          theme="gray"
          label="Create link"
        />
      </div>
    </template>
  </Dialog>
</template>
