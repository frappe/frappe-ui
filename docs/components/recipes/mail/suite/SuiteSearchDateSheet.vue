<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import dayjs from 'dayjs'
import { BottomSheet, Button, DatePicker, TabButtons } from 'frappe-ui'

// Phone: a custom date range. Past dates only.
const props = defineProps<{ open: boolean; after: string; before: string }>()
const emit = defineEmits<{
  (event: 'update:open', value: boolean): void
  (event: 'apply', value: { after: string; before: string }): void
}>()

const sheet = computed({
  get: () => props.open,
  set: (v: boolean) => emit('update:open', v),
})
const today = dayjs().format('YYYY-MM-DD')

const mode = ref<'before' | 'after' | 'between'>('before')
const start = ref('')
const end = ref('')

watch(
  () => props.open,
  (o) => {
    if (!o) return
    mode.value =
      props.after && props.before ? 'between' : props.after ? 'after' : 'before'
    start.value = props.after
    end.value = props.before
  },
)

const MODES = [
  { label: 'Before', value: 'before' },
  { label: 'After', value: 'after' },
  { label: 'Between', value: 'between' },
]

const ready = computed(() =>
  mode.value === 'before'
    ? !!end.value
    : mode.value === 'after'
      ? !!start.value
      : !!start.value && !!end.value,
)

function apply() {
  emit('apply', {
    after: mode.value === 'before' ? '' : start.value,
    before: mode.value === 'after' ? '' : end.value,
  })
  emit('update:open', false)
}
</script>

<template>
  <BottomSheet v-model:open="sheet" title="Date">
    <div class="flex flex-col gap-4 px-4 pb-4">
      <TabButtons v-model="mode" :options="MODES" />
      <div class="grid gap-3">
        <DatePicker
          v-if="mode !== 'before'"
          v-model="start"
          :label="mode === 'after' ? 'After' : 'From'"
          :max="today"
        />
        <DatePicker
          v-if="mode !== 'after'"
          v-model="end"
          :label="mode === 'before' ? 'Before' : 'To'"
          :max="today"
        />
      </div>
      <div class="flex gap-2">
        <Button
          class="flex-1"
          label="Clear"
          @click="
            (emit('apply', { after: '', before: '' }),
            emit('update:open', false))
          "
        />
        <Button
          class="flex-1"
          variant="solid"
          theme="gray"
          label="Apply"
          :disabled="!ready"
          @click="apply"
        />
      </div>
    </div>
  </BottomSheet>
</template>
