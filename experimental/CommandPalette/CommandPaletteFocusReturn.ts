import { injectDialogRootContext } from 'reka-ui'
import { defineComponent, onUnmounted, watch } from 'vue'

/**
 * Returns the focus to what opened the palette, but only when nothing else
 * took it. Reka returns it unconditionally, which pulls the focus out of a
 * field that the picked command just focused. Rendered inside the dialog,
 * the only place reka's dialog context can be injected.
 */
export default defineComponent({
  name: 'CommandPaletteFocusReturn',
  props: { open: { type: Boolean, required: true } },
  setup(props) {
    const dialog = injectDialogRootContext()
    let returnTo: HTMLElement | undefined

    // Reka refocuses its trigger once the exit animation ends, and that call
    // cannot be prevented, so the trigger is taken from it on close. A reopen
    // during the exit animation keeps the content mounted, so reka does not
    // record the trigger again; the earlier one still holds.
    watch(
      () => props.open,
      (open) => {
        if (open) return
        returnTo = dialog.triggerElement.value ?? returnTo
        dialog.triggerElement.value = undefined
      },
    )

    // Unmounted with the content, after the exit animation, so a command has
    // had its chance to move the focus. Focus left on the palette falls back
    // to the body once the palette leaves the document.
    onUnmounted(() => {
      const active = document.activeElement
      const focusIsFree = !active || active === document.body
      if (focusIsFree && returnTo?.isConnected) returnTo.focus()
      returnTo = undefined
    })

    return () => null
  },
})
