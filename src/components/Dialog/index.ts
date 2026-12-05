import { defineComponent, h, inject, onBeforeUnmount, type Ref } from 'vue'
import DialogMain from './Dialog.vue'
import { DialogTitle, DialogDescription, DialogClose } from 'reka-ui'

export type {
  DialogProps,
  DialogEmits,
  DialogSlots,
  DialogSlotProps,
  DialogActionsSlotProps,
  DialogAction,
  DialogReactiveAction,
  DialogActionContext,
  DialogPosition,
  DialogSize,
  DialogTheme,
} from './types'

type DialogExport = typeof DialogMain & {
  Title: typeof DialogTitle
  Description: typeof DialogDescription
  Close: typeof DialogClose
}

const Dialog = DialogMain as DialogExport
Dialog.Title = DialogTitle
Dialog.Description = defineComponent((_, { slots }) => {
  const count = inject<Ref<number> | null>('dialog-description', null)
  if (count) count.value++
  onBeforeUnmount(() => count && count.value--)
  return () => h(DialogDescription, null, slots)
}) as unknown as typeof DialogDescription
Dialog.Close = DialogClose

export { Dialog }
