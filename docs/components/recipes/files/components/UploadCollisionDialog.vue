<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  Button,
  Checkbox,
  Dialog,
  FormControl,
  Radio,
  RadioGroup,
} from 'frappe-ui'
import { collisions, resolveCollision } from '../state'

const current = computed(() => collisions.value[0] ?? null)
const open = computed({
  get: () => !!current.value,
  set: (value) => {
    if (!value && current.value) resolveCollision({ action: 'skip' }, false)
  },
})
const action = ref<'keep' | 'replace' | 'rename'>('keep')
const renamed = ref('')
const applyToAll = ref(false)
const batch = computed(() => collisions.value.length > 1)

watch(current, (c) => {
  action.value = 'keep'
  renamed.value = c?.freeTitle ?? ''
  applyToAll.value = false
})

const valid = computed(
  () =>
    action.value !== 'rename' ||
    (!!renamed.value.trim() &&
      renamed.value.trim() !== current.value?.file.name),
)
const submitLabel = computed(() =>
  action.value === 'replace'
    ? 'Replace'
    : action.value === 'rename'
      ? 'Rename'
      : 'Keep both',
)
function submit() {
  if (!valid.value) return
  resolveCollision(
    action.value === 'rename'
      ? { action: 'rename', title: renamed.value.trim() }
      : { action: action.value },
    applyToAll.value && action.value !== 'rename',
  )
}
</script>

<template>
  <Dialog v-model:open="open" title="A file with this name exists" size="md">
    <form
      v-if="current"
      id="collision"
      class="space-y-4"
      @submit.prevent="submit"
    >
      <p class="text-p-base text-ink-gray-7">
        This folder already has a file named “{{ current.file.name }}”.
      </p>
      <RadioGroup v-model="action" orientation="vertical">
        <Radio
          value="keep"
          label="Keep both"
          :description="`Upload as ${current.freeTitle}.`"
        />
        <Radio
          value="replace"
          label="Replace"
          description="The current file is not kept."
        />
        <Radio value="rename" label="Rename" />
      </RadioGroup>
      <FormControl
        v-if="action === 'rename'"
        v-model="renamed"
        label="New name"
        required
      />
      <Checkbox
        v-if="batch"
        v-model="applyToAll"
        label="Apply to all"
        :disabled="action === 'rename'"
      />
    </form>
    <template #actions>
      <div class="flex justify-end gap-2">
        <Button
          label="Skip"
          @click="resolveCollision({ action: 'skip' }, false)"
        />
        <Button
          type="submit"
          form="collision"
          variant="solid"
          :theme="action === 'replace' ? 'red' : 'gray'"
          :label="submitLabel"
          :disabled="!valid"
        />
      </div>
    </template>
  </Dialog>
</template>
