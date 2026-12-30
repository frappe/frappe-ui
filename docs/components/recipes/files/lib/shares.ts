import { reactive } from 'vue'

/** Public-on-the-web switch and the organisation-wide role, per item. 0 means not shared. */
export const publicOn = reactive<Record<string, boolean>>({})
export const general = reactive<Record<string, number>>({})
