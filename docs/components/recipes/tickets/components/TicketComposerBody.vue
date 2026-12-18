<script setup>
import { computed, ref } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { Badge, Button, Divider, FileUploader, TextInput } from 'frappe-ui'
import {
  CommentKit,
  Editor,
  EditorContent,
  EditorFixedMenu,
  commentToolbar,
} from 'frappe-ui/editor'

// One channel of Helpdesk's composer window, ported from its ComposerEditor and
// the Email / Comment composers: the header fields (email only), the editor, and
// a footer with the attach button and the toolbar on the left and Discard and
// Send on the right. It holds no send logic: it emits `submit` with the HTML.
const props = defineProps({
  ticket: { type: Object, required: true },
  kind: { type: String, required: true },
})
const emit = defineEmits(['submit'])
const html = defineModel({ type: String, default: '' })

const extensions = [CommentKit]
const isEmail = computed(() => props.kind === 'email')
const placeholder = computed(() =>
  isEmail.value
    ? `Hi ${props.ticket.contact.name.split(' ')[0]}, we are looking into this issue.`
    : '@Priya could you please look into this?',
)
// 40px to tap on a phone, compact beside a mouse.
const narrow = useMediaQuery('(max-width: 639px)')
const small = computed(() => (narrow.value ? 'lg' : 'xs'))
const showCc = ref(false)
const showBcc = ref(false)
const root = ref(null)

function focus() {
  root.value?.querySelector('[contenteditable="true"]')?.focus()
}
// The full-screen sheet on a phone has its Send in the top bar, so the body
// can send on request, through the Editor's exposed `editor` and `isEmpty`.
const editorRef = ref(null)
function send() {
  const field = editorRef.value
  if (field?.editor && !field.isEmpty) submit(field.editor, false)
}
defineExpose({ focus, send })

function submit(editor, isEmpty) {
  if (isEmpty) return
  emit('submit', editor.getHTML())
  editor.commands.clearContent()
}
</script>

<template>
  <div ref="root" class="flex h-full min-h-0 flex-col">
    <Editor
      ref="editorRef"
      v-model="html"
      :extensions="extensions"
      :placeholder="placeholder"
    >
      <template #default="{ editor, isEmpty }">
        <div
          class="flex min-h-0 flex-1 flex-col"
          @keydown.ctrl.enter.capture.stop="submit(editor, isEmpty)"
          @keydown.meta.enter.capture.stop="submit(editor, isEmpty)"
        >
          <template v-if="isEmail">
            <div class="px-3">
              <div class="flex items-center gap-2 py-1.5">
                <span
                  class="relative bottom-px shrink-0 text-xs leading-6 text-ink-gray-4"
                  >To</span
                >
                <div class="flex min-w-0 flex-1 flex-wrap items-center gap-1">
                  <Badge variant="subtle" :label="ticket.contact.email" />
                </div>
                <div class="flex shrink-0 items-center gap-1">
                  <Button
                    :variant="showCc ? 'subtle' : 'ghost'"
                    label="CC"
                    :size="small"
                    :aria-pressed="showCc"
                    @click="showCc = !showCc"
                  />
                  <Button
                    :variant="showBcc ? 'subtle' : 'ghost'"
                    label="BCC"
                    :size="small"
                    :aria-pressed="showBcc"
                    @click="showBcc = !showBcc"
                  />
                </div>
              </div>
              <div v-if="showCc" class="flex items-start gap-2 py-1.5">
                <span
                  class="relative bottom-px shrink-0 text-xs leading-6 text-ink-gray-4"
                  >CC</span
                >
                <TextInput
                  class="flex-1"
                  variant="ghost"
                  size="sm"
                  aria-label="CC"
                />
              </div>
              <div v-if="showBcc" class="flex items-start gap-2 py-1.5">
                <span
                  class="relative bottom-px shrink-0 text-xs leading-6 text-ink-gray-4"
                  >BCC</span
                >
                <TextInput
                  class="flex-1"
                  variant="ghost"
                  size="sm"
                  aria-label="BCC"
                />
              </div>
            </div>
            <Divider flex-item class="mt-2" />
          </template>

          <div
            class="composer-body flex max-h-[50vh] min-h-28 flex-1 max-sm:max-h-none flex-col overflow-y-auto px-3 pb-2.5"
          >
            <EditorContent class="prose-sm max-w-full flex-1 pb-8 pt-4" />
          </div>

          <div class="mt-auto">
            <div
              class="flex items-center justify-between gap-2 border-t border-outline-gray-1 px-3 py-1.5"
            >
              <div
                class="min-w-0 max-w-[70%] overflow-hidden max-sm:max-w-none"
              >
                <!-- -m-1 p-1 holds the buttons' focus ring inside the scroll. -->
                <div class="-m-1 flex items-center gap-1 overflow-x-auto p-1">
                  <FileUploader>
                    <template #default="{ openFileSelector }">
                      <Button
                        variant="ghost"
                        :size="small"
                        icon="lucide-paperclip"
                        aria-label="Attach file"
                        class="shrink-0"
                        @click="openFileSelector()"
                      />
                    </template>
                  </FileUploader>
                  <span class="mx-1 flex h-4 shrink-0">
                    <Divider orientation="vertical" flex-item />
                  </span>
                  <EditorFixedMenu :items="commentToolbar" />
                </div>
              </div>
              <div class="flex shrink-0 items-center gap-2 max-sm:hidden">
                <Button
                  v-if="!isEmpty"
                  size="xs"
                  label="Discard"
                  @click="editor.commands.clearContent()"
                />
                <Button
                  variant="solid"
                  size="xs"
                  :label="isEmail ? 'Send' : 'Comment'"
                  :disabled="isEmpty"
                  @click="submit(editor, isEmpty)"
                />
              </div>
            </div>
          </div>
        </div>
      </template>
    </Editor>
  </div>
</template>
