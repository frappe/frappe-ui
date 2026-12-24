import { useRouter } from 'vue-router'
import { list } from './tasks'

// Opens a task's page and remembers it as the active row, so coming back to the
// list lands on the row you left.
// `origin` is where it was opened from; the detail page's breadcrumbs follow it.
export function useOpenTask(origin = 'list') {
  const router = useRouter()
  return (task) => {
    list.active = String(task.id)
    list.origin = origin
    // Coming back by mouse leaves the row remembered but not drawn; Esc on the
    // detail page turns the highlight back on.
    list.keyboard = false
    list.recent = [
      task.id,
      ...list.recent.filter((id) => id !== task.id),
    ].slice(0, 5)
    router.push(`/tasks/${task.id}`)
  }
}
