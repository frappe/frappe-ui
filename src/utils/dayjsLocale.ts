import { dayjs } from './dayjs'

type LocaleModule = { default: ILocale }

/**
 * The dayjs locales that Frappe's languages resolve to. Each one is its own
 * dynamic import, so an app downloads only the locale its user needs, and
 * nothing for English.
 */
const LOCALES: Record<string, () => Promise<LocaleModule>> = {
  af: () => import('dayjs/esm/locale/af'),
  am: () => import('dayjs/esm/locale/am'),
  ar: () => import('dayjs/esm/locale/ar'),
  bg: () => import('dayjs/esm/locale/bg'),
  bn: () => import('dayjs/esm/locale/bn'),
  bo: () => import('dayjs/esm/locale/bo'),
  bs: () => import('dayjs/esm/locale/bs'),
  ca: () => import('dayjs/esm/locale/ca'),
  cs: () => import('dayjs/esm/locale/cs'),
  da: () => import('dayjs/esm/locale/da'),
  de: () => import('dayjs/esm/locale/de'),
  el: () => import('dayjs/esm/locale/el'),
  'en-gb': () => import('dayjs/esm/locale/en-gb'),
  eo: () => import('dayjs/esm/locale/eo'),
  es: () => import('dayjs/esm/locale/es'),
  'es-do': () => import('dayjs/esm/locale/es-do'),
  'es-mx': () => import('dayjs/esm/locale/es-mx'),
  et: () => import('dayjs/esm/locale/et'),
  fa: () => import('dayjs/esm/locale/fa'),
  fi: () => import('dayjs/esm/locale/fi'),
  fr: () => import('dayjs/esm/locale/fr'),
  gu: () => import('dayjs/esm/locale/gu'),
  he: () => import('dayjs/esm/locale/he'),
  hi: () => import('dayjs/esm/locale/hi'),
  hr: () => import('dayjs/esm/locale/hr'),
  hu: () => import('dayjs/esm/locale/hu'),
  id: () => import('dayjs/esm/locale/id'),
  is: () => import('dayjs/esm/locale/is'),
  it: () => import('dayjs/esm/locale/it'),
  ja: () => import('dayjs/esm/locale/ja'),
  km: () => import('dayjs/esm/locale/km'),
  kn: () => import('dayjs/esm/locale/kn'),
  ko: () => import('dayjs/esm/locale/ko'),
  ku: () => import('dayjs/esm/locale/ku'),
  lo: () => import('dayjs/esm/locale/lo'),
  lt: () => import('dayjs/esm/locale/lt'),
  lv: () => import('dayjs/esm/locale/lv'),
  mk: () => import('dayjs/esm/locale/mk'),
  ml: () => import('dayjs/esm/locale/ml'),
  mn: () => import('dayjs/esm/locale/mn'),
  mr: () => import('dayjs/esm/locale/mr'),
  ms: () => import('dayjs/esm/locale/ms'),
  my: () => import('dayjs/esm/locale/my'),
  nb: () => import('dayjs/esm/locale/nb'),
  nl: () => import('dayjs/esm/locale/nl'),
  pl: () => import('dayjs/esm/locale/pl'),
  pt: () => import('dayjs/esm/locale/pt'),
  'pt-br': () => import('dayjs/esm/locale/pt-br'),
  ro: () => import('dayjs/esm/locale/ro'),
  ru: () => import('dayjs/esm/locale/ru'),
  rw: () => import('dayjs/esm/locale/rw'),
  si: () => import('dayjs/esm/locale/si'),
  sk: () => import('dayjs/esm/locale/sk'),
  sl: () => import('dayjs/esm/locale/sl'),
  sq: () => import('dayjs/esm/locale/sq'),
  sr: () => import('dayjs/esm/locale/sr'),
  sv: () => import('dayjs/esm/locale/sv'),
  sw: () => import('dayjs/esm/locale/sw'),
  ta: () => import('dayjs/esm/locale/ta'),
  te: () => import('dayjs/esm/locale/te'),
  th: () => import('dayjs/esm/locale/th'),
  tr: () => import('dayjs/esm/locale/tr'),
  uk: () => import('dayjs/esm/locale/uk'),
  ur: () => import('dayjs/esm/locale/ur'),
  uz: () => import('dayjs/esm/locale/uz'),
  vi: () => import('dayjs/esm/locale/vi'),
  zh: () => import('dayjs/esm/locale/zh'),
  'zh-tw': () => import('dayjs/esm/locale/zh-tw'),
}

/**
 * The dayjs locale for a Frappe language code: `pt-BR` gives `pt-br`, and a
 * regional code with no locale of its own falls back to its language
 * (`es-AR` gives `es`). `en` when there is no match.
 */
export function dayjsLocaleName(lang?: string | null): string {
  const name = String(lang || '')
    .trim()
    .toLowerCase()
    .replaceAll('_', '-')
  if (Object.hasOwn(LOCALES, name)) return name
  const base = name.split('-')[0]
  return Object.hasOwn(LOCALES, base) ? base : 'en'
}

/**
 * Make dayjs, and so every date frappe-ui and the app format with it, use the
 * user's language. Call it with the user's Frappe language code before the app
 * mounts: dates already on screen do not change. Resolves to the locale set.
 */
export async function setDayjsLocale(lang?: string | null): Promise<string> {
  const name = dayjsLocaleName(lang)
  if (name === 'en') {
    dayjs.locale('en')
    return name
  }
  const locale = (await LOCALES[name]()).default
  dayjs.locale(locale)
  return name
}
