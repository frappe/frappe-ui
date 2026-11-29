import { injectDialogRootContext } from 'reka-ui'
import { defineComponent, onUnmounted, watch } from 'vue'

/** Returns focus to the opener only when nothing else took it (reka always does). */
export default defineComponent({
  name: 'CommandPaletteFocusReturn',
  props: { open: { type: Boolean, required: true } },
  setup(props) {
    const dialog = injectDialogRootContext()
    let returnTo: HTMLElement | undefined

    // Take reka's trigger so it cannot refocus it. A reopen mid-exit keeps the
    // content mounted, so reka records no new trigger; keep the earlier one.
    watch(
      () => props.open,
      (open) => {
        if (open) return
        returnTo = dialog.triggerElement.value ?? returnTo
        dialog.triggerElement.value = undefined
      },
    )

    // Runs after the exit animation, once a picked command could move the focus.
    onUnmounted(() => {
      const active = document.activeElement
      const focusIsFree = !active || active === document.body
      if (focusIsFree && returnTo?.isConnected) returnTo.focus()
      returnTo = undefined
    })

    return () => null
  },
})
