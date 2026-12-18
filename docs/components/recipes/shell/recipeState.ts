import { ref, type Ref } from 'vue'

// The demo states a recipe can show (First use, Many items, Long text…). The
// docs preview starts on the first option; pick another from the page URL,
// e.g. `/recipes/demo/files-desktop?state=First+use`. An app drops this and
// reads its real data instead.
export function useRecipeState<T extends string>(
  name: string,
  options: readonly T[],
): Ref<T> {
  const key = name.toLowerCase().replace(/\s+/g, '-')
  const picked =
    typeof window === 'undefined'
      ? null
      : new URLSearchParams(window.location.search).get(key)
  return ref(
    options.find((option) => option === picked) ?? options[0],
  ) as Ref<T>
}
