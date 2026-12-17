import type { createLowlight } from 'lowlight'
import type { LanguageFn } from 'highlight.js'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import type { EditorView } from '@tiptap/pm/view'

export type LowlightInstance = ReturnType<typeof createLowlight>

export interface EditorLanguage {
  label: string
  value: string
}

type LanguageLoader = () => Promise<{ default: LanguageFn }>

/**
 * Lazy loaders for lowlight's 37 `common` grammars.
 *
 * Loading `lowlight`'s `common` bundle eagerly pulls ~302 KiB raw (~79 KiB gz)
 * of highlight.js grammars into every editor chunk. Keeping them as dynamic
 * imports lets Vite split each grammar into its own async chunk and fetch only
 * the languages actually used in a document.
 */
export const COMMON_LANGUAGE_LOADERS: Record<string, LanguageLoader> = {
  arduino: () => import('highlight.js/lib/languages/arduino'),
  bash: () => import('highlight.js/lib/languages/bash'),
  c: () => import('highlight.js/lib/languages/c'),
  cpp: () => import('highlight.js/lib/languages/cpp'),
  csharp: () => import('highlight.js/lib/languages/csharp'),
  css: () => import('highlight.js/lib/languages/css'),
  diff: () => import('highlight.js/lib/languages/diff'),
  go: () => import('highlight.js/lib/languages/go'),
  graphql: () => import('highlight.js/lib/languages/graphql'),
  ini: () => import('highlight.js/lib/languages/ini'),
  java: () => import('highlight.js/lib/languages/java'),
  javascript: () => import('highlight.js/lib/languages/javascript'),
  json: () => import('highlight.js/lib/languages/json'),
  kotlin: () => import('highlight.js/lib/languages/kotlin'),
  less: () => import('highlight.js/lib/languages/less'),
  lua: () => import('highlight.js/lib/languages/lua'),
  makefile: () => import('highlight.js/lib/languages/makefile'),
  markdown: () => import('highlight.js/lib/languages/markdown'),
  objectivec: () => import('highlight.js/lib/languages/objectivec'),
  perl: () => import('highlight.js/lib/languages/perl'),
  php: () => import('highlight.js/lib/languages/php'),
  'php-template': () => import('highlight.js/lib/languages/php-template'),
  plaintext: () => import('highlight.js/lib/languages/plaintext'),
  python: () => import('highlight.js/lib/languages/python'),
  'python-repl': () => import('highlight.js/lib/languages/python-repl'),
  r: () => import('highlight.js/lib/languages/r'),
  ruby: () => import('highlight.js/lib/languages/ruby'),
  rust: () => import('highlight.js/lib/languages/rust'),
  scss: () => import('highlight.js/lib/languages/scss'),
  shell: () => import('highlight.js/lib/languages/shell'),
  sql: () => import('highlight.js/lib/languages/sql'),
  swift: () => import('highlight.js/lib/languages/swift'),
  typescript: () => import('highlight.js/lib/languages/typescript'),
  vbnet: () => import('highlight.js/lib/languages/vbnet'),
  wasm: () => import('highlight.js/lib/languages/wasm'),
  xml: () => import('highlight.js/lib/languages/xml'),
  yaml: () => import('highlight.js/lib/languages/yaml'),
}

const LANGUAGE_ALIASES: Record<string, string> = {
  'c++': 'cpp',
  cc: 'cpp',
  console: 'shell',
  cs: 'csharp',
  cxx: 'cpp',
  golang: 'go',
  gql: 'graphql',
  h: 'c',
  hpp: 'cpp',
  htm: 'xml',
  html: 'xml',
  js: 'javascript',
  jsx: 'javascript',
  kt: 'kotlin',
  mak: 'makefile',
  md: 'markdown',
  mk: 'makefile',
  mkd: 'markdown',
  mm: 'objectivec',
  objc: 'objectivec',
  pl: 'perl',
  py: 'python',
  rb: 'ruby',
  rs: 'rust',
  sh: 'bash',
  svg: 'xml',
  text: 'plaintext',
  toml: 'ini',
  ts: 'typescript',
  tsx: 'typescript',
  txt: 'plaintext',
  vb: 'vbnet',
  xhtml: 'xml',
  yml: 'yaml',
  zsh: 'bash',
}

export function resolveLanguageName(language: string): string {
  const normalized = language.trim().toLowerCase()
  return LANGUAGE_ALIASES[normalized] ?? normalized
}

const inflightByInstance = new WeakMap<
  LowlightInstance,
  Map<string, Promise<boolean>>
>()

function getInflightMap(lowlight: LowlightInstance) {
  let map = inflightByInstance.get(lowlight)
  if (!map) {
    map = new Map()
    inflightByInstance.set(lowlight, map)
  }
  return map
}

/**
 * Load and register a common highlight.js grammar on `lowlight` if it is not
 * already registered. Deduplicates concurrent loads per instance and returns
 * `true` only when a grammar was newly registered.
 */
export function loadLowlightLanguage(
  lowlight: LowlightInstance,
  language: string | null | undefined,
): Promise<boolean> {
  if (!language) return Promise.resolve(false)
  const canonical = resolveLanguageName(language)
  const loader = COMMON_LANGUAGE_LOADERS[canonical]
  if (!loader || lowlight.registered(canonical)) return Promise.resolve(false)

  const inflight = getInflightMap(lowlight)
  const existing = inflight.get(canonical)
  if (existing) return existing

  const promise = loader()
    .then((mod) => {
      if (lowlight.registered(canonical)) return false
      lowlight.register(canonical, mod.default)
      return true
    })
    .catch(() => false)
    .finally(() => {
      inflight.delete(canonical)
    })

  inflight.set(canonical, promise)
  return promise
}

function refreshCodeBlocksForLanguage(
  view: EditorView,
  nodeName: string,
  loadedCanonical: string,
  defaultLanguage?: string | null,
) {
  if (view.isDestroyed) return
  const tr = view.state.tr
  let touched = false
  view.state.doc.descendants((node, pos) => {
    if (node.type.name !== nodeName) return
    const raw = (node.attrs.language as string | null) || defaultLanguage
    if (raw && resolveLanguageName(raw) === loadedCanonical) {
      tr.setNodeMarkup(pos, node.type, { ...node.attrs })
      touched = true
    }
  })
  if (touched) {
    tr.setMeta('addToHistory', false)
    view.dispatch(tr)
  }
}

/**
 * ProseMirror plugin that lazily loads grammars for any `codeBlock` nodes in
 * the document and refreshes their lowlight decorations once registered.
 */
export function createLazyLowlightPlugin(
  nodeName: string,
  lowlight: LowlightInstance,
  defaultLanguage?: string | null,
) {
  const ensureDocumentLanguages = (view: EditorView) => {
    const needed = new Set<string>()
    view.state.doc.descendants((node) => {
      if (node.type.name !== nodeName) return
      const raw = (node.attrs.language as string | null) || defaultLanguage
      if (!raw) return
      const canonical = resolveLanguageName(raw)
      if (COMMON_LANGUAGE_LOADERS[canonical] && !lowlight.registered(canonical)) {
        needed.add(canonical)
      }
    })
    for (const canonical of needed) {
      void loadLowlightLanguage(lowlight, canonical).then((registered) => {
        if (registered) {
          refreshCodeBlocksForLanguage(view, nodeName, canonical, defaultLanguage)
        }
      })
    }
  }

  return new Plugin({
    key: new PluginKey('lazyLowlightLanguages'),
    view(editorView) {
      ensureDocumentLanguages(editorView)
      return {
        update(view, prevState) {
          if (view.state.doc !== prevState.doc) {
            ensureDocumentLanguages(view)
          }
        },
      }
    },
  })
}

/**
 * Build the deduped, alphabetically sorted list of selectable code-block
 * languages from a lowlight instance plus the lazy-loadable common grammars.
 *
 * The `html` → `xml` alias is applied exactly ONCE: lowlight registers the
 * grammar under `xml`, but authors expect to pick "html". If `html` is not
 * already registered we add a single `{ label: 'html', value: 'xml' }` entry.
 */
export function listEditorLanguages(
  lowlight: LowlightInstance,
): EditorLanguage[] {
  const seen = new Set<string>()
  const languages: EditorLanguage[] = []

  const push = (label: string, value: string) => {
    if (seen.has(value)) return
    seen.add(value)
    languages.push({ label, value })
  }

  for (const name of lowlight.listLanguages()) {
    push(name, name)
  }
  for (const name of Object.keys(COMMON_LANGUAGE_LOADERS)) {
    push(name, name)
  }

  // html→xml alias: lowlight registers the grammar under `value: 'xml'`, but
  // authors expect to pick "html". This is a label-only alias, so it must be
  // added explicitly — routing it through `push` would be rejected by the
  // value-based dedup (the `xml` value is already seen). Guard on the label so
  // we never add a duplicate "html" entry.
  if (!languages.some((language) => language.label === 'html')) {
    languages.push({ label: 'html', value: 'xml' })
  }

  return languages.sort((a, b) => a.label.localeCompare(b.label))
}
