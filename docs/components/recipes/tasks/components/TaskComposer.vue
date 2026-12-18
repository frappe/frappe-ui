<script setup>
import { ref } from 'vue'
import { Button, FileUploader, KeyboardShortcut } from 'frappe-ui'
import {
  CommentKit,
  Editor,
  EditorContent,
  EditorFixedMenu,
  commentToolbar,
} from 'frappe-ui/editor'
import { addComment, fold, grow, richText } from '../lib/tasks'

// The comment box: one container, the editor on top and a footer inside the
// same box. At rest it is one line and the footer is hidden; focusing it, or
// having something typed in it, opens it to about three lines and shows the
// footer. The author's avatar sits in the activity's own gutter, so it isn't
// drawn here.
const props = defineProps({
  task: { type: Object, required: true },
})

const extensions = [CommentKit]
const html = ref('')
const focused = ref(false)
const showFormat = ref(false)
const box = ref(null)

const isOpen = (isEmpty) => focused.value || !isEmpty

function submit(editor, isEmpty) {
  if (isEmpty) return
  addComment(props.task, editor.getHTML())
  editor.commands.clearContent()
}

function discard(editor) {
  editor.commands.clearContent()
  collapse(editor)
}

function collapse(editor) {
  showFormat.value = false
  focused.value = false
  editor.commands.blur()
}

function onFocusOut(event, isEmpty) {
  if (box.value?.contains(event.relatedTarget)) return
  if (isEmpty) {
    focused.value = false
    showFormat.value = false
  }
}
</script>

<template>
  <Editor v-model="html" :extensions="extensions" placeholder="Leave a comment">
    <template #default="{ editor, isEmpty }">
      <div
        ref="box"
        class="min-w-0 rounded-5 border border-outline-gray-2 bg-surface-base focus-within:border-outline-gray-4 focus-within:ring-2 focus-within:ring-outline-gray-3"
        @focusin="focused = true"
        @focusout="onFocusOut($event, isEmpty)"
        @keydown.meta.enter.prevent="submit(editor, isEmpty)"
        @keydown.ctrl.enter.prevent="submit(editor, isEmpty)"
        @keydown.esc="isEmpty && collapse(editor)"
      >
        <EditorContent
          :editor="editor"
          class="px-3 py-2"
          :class="[
            richText,
            isOpen(isEmpty)
              ? ['min-h-[3.75rem]', grow.open]
              : ['min-h-0', grow.closed],
          ]"
        />
        <!-- The footer opens by growing its grid row from 0fr to 1fr, so the
             real height animates without a measured or maximum value, and it
             fades with it. While closed it is inert: no focus, no clicks. -->
        <div
          class="grid"
          :class="isOpen(isEmpty) ? fold.open : fold.closed"
          :inert="!isOpen(isEmpty)"
        >
          <div class="min-h-0 overflow-hidden">
            <div
              class="flex flex-wrap items-center justify-between gap-2 px-2 pb-2"
            >
              <div class="flex items-center gap-1">
                <FileUploader>
                  <template #default="{ openFileSelector }">
                    <Button
                      variant="ghost"
                      size="sm"
                      icon="lucide-paperclip"
                      tooltip="Attach a file"
                      @click="openFileSelector()"
                    />
                  </template>
                </FileUploader>
                <Button
                  variant="ghost"
                  size="sm"
                  icon="lucide-type"
                  tooltip="Text formatting"
                  :aria-pressed="showFormat"
                  @click="showFormat = !showFormat"
                />
                <EditorFixedMenu v-if="showFormat" :items="commentToolbar" />
              </div>
              <div class="flex items-center gap-2">
                <Button
                  v-if="!isEmpty"
                  variant="ghost"
                  size="sm"
                  label="Discard"
                  @click="discard(editor)"
                />
                <Button
                  variant="subtle"
                  size="sm"
                  label="Comment"
                  :disabled="isEmpty"
                  @click="submit(editor, isEmpty)"
                >
                  <template #suffix>
                    <KeyboardShortcut combo="Mod+Enter" />
                  </template>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </Editor>
</template>
