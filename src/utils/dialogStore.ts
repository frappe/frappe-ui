import { ref, type Component, type Ref } from 'vue'
import { moduleSingleton } from './moduleSingleton'

export interface DialogInstance {
  id: number
  component: Component
}

// The stack is written by `dialog.*` (a .ts module, so Vite may pre-bundle it)
// and read by <Dialogs /> (an SFC, always raw source). Keeping the store in its
// own leaf module lets <Dialogs /> (and <FrappeUIProvider />) mount without
// pulling FormControl, DatePicker, Combobox, dayjs, or DOMPurify into the entry
// chunk when imperative dialogs are never imported.
const stack = moduleSingleton('dialog-stack', () => ({
  dialogs: ref<DialogInstance[]>([]),
  nextId: 0,
}))

export const dialogs: Ref<DialogInstance[]> = stack.dialogs

export function addDialog(component: Component): number {
  const id = stack.nextId++
  dialogs.value = [...dialogs.value, { id, component }]
  return id
}

export function removeDialog(id: number) {
  dialogs.value = dialogs.value.filter((d) => d.id !== id)
}
