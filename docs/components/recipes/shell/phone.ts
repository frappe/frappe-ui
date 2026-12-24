import './phone.css'
import './phoneSelect.css'
import {
  computed,
  inject,
  provide,
  ref,
  toValue,
  type InjectionKey,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'

// A recipe's phone page provides `true` for everything under it, so the shared
// parts (a list's header, a detail page) draw the phone header instead of the
// desktop one. An app would read its own "is phone" state here.
const phoneKey: InjectionKey<Ref<boolean>> = Symbol('phone')

export const providePhone = (on: MaybeRefOrGetter<boolean> = true) =>
  provide(
    phoneKey,
    computed(() => toValue(on)),
  )
export const usePhone = () => inject(phoneKey, ref(false))
