import { ref } from 'vue'

// One settings dialog per app. The sidebar's gear and any menu entry that says
// "Settings" open the same one.
export const settingsOpen = ref(false)
export const openSettings = () => (settingsOpen.value = true)
