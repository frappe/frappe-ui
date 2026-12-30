import { ref } from 'vue'

// The search palette: opened from the sidebar, Mod+K, "/" and the page's search button.
export const searchOpen = ref(false)
export const searchQuery = ref('')

export function openSearch(query = '') {
  searchQuery.value = query
  searchOpen.value = true
}
