import { useRouter } from 'vue-router'
import { list } from './deals'

// Opens a deal's page and remembers where it was opened from, so the page's
// breadcrumbs, previous and next follow it.
export function useOpenDeal(origin) {
  const router = useRouter()
  return (deal, from = origin) => {
    list.origin = from
    router.push(`/deals/${deal.id}`)
  }
}
