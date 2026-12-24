/**
 * The published package manifest.
 *
 * These assert what `npm publish` puts in the tarball and what a consumer's
 * resolver sees: the files list, the `exports` conditions, the bins, and the
 * rule that every bare import in shipped code is a declared dependency.
 */
import { describe, expect, it } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'
import { builtinModules } from 'node:module'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const pkg = JSON.parse(
  fs.readFileSync(path.join(root, 'package.json'), 'utf8'),
) as {
  bin: Record<string, string>
  files: string[]
  imports: Record<string, string[]>
  exports: Record<string, Record<string, string>>
  dependencies: Record<string, string>
  peerDependencies: Record<string, string>
  devDependencies: Record<string, string>
}

/** The negation patterns that keep development files out of the tarball. */
const EXCLUSIONS = [
  '!**/*.test.ts',
  '!**/*.test.js',
  '!**/*.spec.ts',
  '!**/*.cy.ts',
  '!**/*.story.vue',
  '!**/*.playground.vue',
  '!**/stories',
  '!**/test-helpers.ts',
  '!src/mocks',
]

describe('files', () => {
  it('excludes tests, specs, stories, playgrounds and the msw mocks', () => {
    expect(pkg.files).toEqual(expect.arrayContaining(EXCLUSIONS))
  })

  it('lists every exclusion after every inclusion', () => {
    // npm applies the list in order, so an inclusion after a negation would
    // put the excluded files back.
    const firstExclusion = pkg.files.findIndex((entry) => entry.startsWith('!'))
    expect(firstExclusion).toBeGreaterThan(0)
    expect(
      pkg.files.slice(firstExclusion).every((e) => e.startsWith('!')),
    ).toBe(true)
  })

  it('ships every bin target', () => {
    const included = pkg.files.filter((entry) => !entry.startsWith('!'))
    for (const target of Object.values(pkg.bin)) {
      const relative = target.replace(/^\.\//, '')
      const shipped = included.some(
        (entry) => entry === relative || relative.startsWith(`${entry}/`),
      )
      expect(shipped, `${relative} is not in "files"`).toBe(true)
      expect(fs.existsSync(path.join(root, relative))).toBe(true)
    }
  })

  it('makes every bin executable from the package root', () => {
    for (const target of Object.values(pkg.bin)) {
      const source = fs.readFileSync(
        path.join(root, target.replace(/^\.\//, '')),
        'utf8',
      )
      expect(source.startsWith('#!')).toBe(true)
    }
  })
})

describe('exports', () => {
  it('gives every code subpath a types condition', () => {
    for (const [subpath, conditions] of Object.entries(pkg.exports)) {
      if (subpath.endsWith('.css') || subpath.endsWith('.json')) continue
      expect(
        Object.keys(conditions),
        `${subpath} has no "types" condition`,
      ).toContain('types')
    }
  })

  it('points every condition at a file that exists', () => {
    for (const conditions of Object.values(pkg.exports)) {
      for (const target of Object.values(conditions)) {
        expect(fs.existsSync(path.join(root, target)), target).toBe(true)
      }
    }
  })

  /**
   * Tailwind v4 resolves package CSS with the `style` condition, so an
   * `@import "frappe-ui/style.css"` fails with "not exported under the
   * condition \"style\"" when only `import` is listed. See
   * .scratch/research/tailwind-v4-1x.md section 3.
   */
  it('resolves every CSS subpath under the `style` condition', () => {
    for (const [subpath, conditions] of Object.entries(pkg.exports)) {
      if (!subpath.endsWith('.css')) continue
      expect(
        Object.keys(conditions),
        `${subpath} has no "style" condition`,
      ).toContain('style')
      expect(conditions.style).toBe(conditions.import ?? conditions.default)
    }
  })

  it('has no wildcard subpath, so `frappe-ui/src/...` stays blocked', () => {
    expect(Object.keys(pkg.exports).some((s) => s.includes('*'))).toBe(false)
  })

  /**
   * `frappe-ui/vite` is hand-written JavaScript with a hand-written `.d.ts`,
   * so the two can drift. A runtime export the declaration file omits is
   * invisible to a TypeScript consumer.
   */
  it('declares every named export of `frappe-ui/vite`', () => {
    const js = fs.readFileSync(path.join(root, 'vite/index.js'), 'utf8')
    const dts = fs.readFileSync(path.join(root, 'vite/index.d.ts'), 'utf8')
    const named = (source: string) => {
      const names = new Set<string>()
      for (const match of source.matchAll(/export\s*\{([^}]*)\}/g)) {
        for (const part of match[1].split(',')) {
          const name = part
            .trim()
            .split(/\s+as\s+/)
            .pop()
            ?.trim()
          if (name) names.add(name)
        }
      }
      for (const match of source.matchAll(
        /export\s+declare\s+function\s+(\w+)/g,
      ))
        names.add(match[1])
      return names
    }
    const missing = [...named(js)].filter((name) => !named(dts).has(name))
    expect(missing).toEqual([])
  })

  // `frappe-ui/tailwind/tokens` had the same hazard until its `.d.ts` became a
  // generated file. `tailwind/tokens/build.test.js` now holds that guard, and
  // compares the whole file rather than the export names.
})

describe('peer dependencies', () => {
  it('pins Tailwind to v3.4 or later, below v4', () => {
    // The preset is a v3 config object, and the spacing scale relies on v3.4
    // reading `theme('spacing')` for minWidth/maxWidth/minHeight. The floor is
    // 3.4.2 because 3.4.0 and 3.4.1 cannot load a config that uses
    // `import.meta`, which lucideIconsPlugin.js and content.js both do.
    expect(pkg.peerDependencies.tailwindcss).toBe('>=3.4.2 <4')
  })

  /**
   * CI installs the dev range, so a dev floor below the peer floor means the
   * suite proves nothing about the version consumers are told to use. On
   * Tailwind 3.3 the sizing families lose the generated scale silently,
   * because 3.3 does not read `theme('spacing')` for them.
   */
  it('keeps the dev Tailwind floor at or above the peer floor', () => {
    const floor = (range: string) => {
      const match = range.match(/(\d+)\.(\d+)\.(\d+)/)
      if (!match) throw new Error(`no version in range: ${range}`)
      return [Number(match[1]), Number(match[2]), Number(match[3])]
    }
    const dev = floor(pkg.devDependencies.tailwindcss)
    const peer = floor(pkg.peerDependencies.tailwindcss)
    expect(
      dev[0] > peer[0] ||
        (dev[0] === peer[0] &&
          (dev[1] > peer[1] || (dev[1] === peer[1] && dev[2] >= peer[2]))),
      `dev ${pkg.devDependencies.tailwindcss} is below peer ${pkg.peerDependencies.tailwindcss}`,
    ).toBe(true)
    // And still inside the peer's upper bound.
    expect(pkg.devDependencies.tailwindcss.startsWith('^3.')).toBe(true)
  })

  /**
   * `frappe-ui/vite` and `frappe-ui/vitepress` are the only entries that need
   * these packages, and `shiki`, `@shikijs/transformers` and
   * `@vue/compiler-dom` are runtime imports of the vitepress entry. A consumer
   * of the main entry installs none of them, so every one is optional.
   */
  it('declares every build-time entry package as an optional peer', () => {
    const optional = [
      'vite',
      'vitepress',
      'shiki',
      '@shikijs/transformers',
      '@vue/compiler-dom',
    ]
    const meta = (
      pkg as unknown as { peerDependenciesMeta: Record<string, unknown> }
    ).peerDependenciesMeta
    for (const name of optional) {
      expect(pkg.peerDependencies[name], `${name} is not a peer`).toBeDefined()
      expect(meta).toMatchObject({ [name]: { optional: true } })
    }
  })

  /**
   * The language packages are a fourth copy of the same ten, after
   * `languages.ts`, `vite/codeLanguages.js` and the devDependencies. Read them
   * out of `languages.ts` rather than listing them again: an eleventh language
   * added there with no peer range ships as a hard resolve failure for every
   * consumer, and this repo stays green because it installs all ten.
   */
  it('declares every language loadLanguage imports as an optional peer', () => {
    const source = fs.readFileSync(
      path.join(root, 'src/molecules/code-editor/languages.ts'),
      'utf8',
    )
    // `[a-z0-9-]` rather than `[a-z]`: a package name with a digit is the
    // silent miss this test exists to catch.
    const languages = new Set(
      [...source.matchAll(/'(@codemirror\/lang-[a-z0-9-]+)'/g)].map(
        (match) => match[1],
      ),
    )
    const meta = (
      pkg as unknown as { peerDependenciesMeta: Record<string, unknown> }
    ).peerDependenciesMeta

    expect(languages.size).toBe(10)
    for (const name of languages) {
      expect(pkg.peerDependencies[name], `${name} is not a peer`).toBeDefined()
      expect(meta).toMatchObject({ [name]: { optional: true } })
    }
  })
})

// ---------------------------------------------------------------------------
// Every bare import in shipped code resolves from a declared dependency.
// ---------------------------------------------------------------------------

const SHIPPED_ROOTS = [
  'src',
  'vite',
  'icons',
  'tailwind',
  'vitepress',
  'experimental',
  'scripts',
]

const NOT_SHIPPED =
  /(\.test\.|\.spec\.|\.cy\.|\.story\.vue|\.playground\.vue|\/stories\/|\/mocks\/)/

function shippedFiles(): string[] {
  const out: string[] = []
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      const relative = full.slice(root.length + 1)
      if (entry.isDirectory()) walk(full)
      else if (
        /\.(ts|js|vue|mjs|cjs)$/.test(entry.name) &&
        !NOT_SHIPPED.test(`/${relative}`)
      )
        out.push(relative)
    }
  }
  for (const dir of SHIPPED_ROOTS) walk(path.join(root, dir))
  out.push('experimental.ts')
  return out
}

const IMPORT_PATTERNS = [
  /^\s*import\s[^'"]*?from\s*['"]([^'"]+)['"]/gm,
  /^\s*import\s*['"]([^'"]+)['"]/gm,
  /^\s*export\s[^'"]*?from\s*['"]([^'"]+)['"]/gm,
  /\bimport\(\s*['"]([^'"]+)['"]\s*\)/g,
]

// A type-only import is erased at build, so it needs no runtime dependency.
// An inline `type` specifier (`import { x, type Y } from 'pkg'`) still leaves a
// runtime import of the package, so only the leading form is skipped here.
const TYPE_ONLY = /^\s*(?:import|export)\s+type\b/

const BUILTINS = new Set(builtinModules)

function packageName(specifier: string): string | null {
  if (/^[.\/#~]/.test(specifier)) return null
  if (specifier.startsWith('node:') || specifier.startsWith('virtual:'))
    return null
  const parts = specifier.split('/')
  const name = specifier.startsWith('@')
    ? parts.slice(0, 2).join('/')
    : parts[0]
  // Node builtins written without the `node:` prefix, and the package's own
  // name (a self-reference, which the `exports` map resolves).
  if (BUILTINS.has(name) || name === 'frappe-ui') return null
  return name
}

/**
 * Resolve a `#` specifier the way a consumer's resolver does: match a pattern
 * key, then try each target in order and take the first file that exists.
 */
function resolveSelfImport(specifier: string): string | null {
  for (const [pattern, targets] of Object.entries(pkg.imports)) {
    const [prefix, suffix] = pattern.split('*')
    if (suffix !== '' || !specifier.startsWith(prefix)) continue
    const rest = specifier.slice(prefix.length)
    for (const target of targets) {
      const file = path.join(root, target.replace('*', rest))
      if (fs.existsSync(file) && fs.statSync(file).isFile()) return file
    }
  }
  return null
}

describe('shipped imports', () => {
  it('imports only declared dependencies', () => {
    const declared = new Set([
      ...Object.keys(pkg.dependencies),
      ...Object.keys(pkg.peerDependencies),
    ])
    const undeclared = new Map<string, string>()

    for (const file of shippedFiles()) {
      const source = fs.readFileSync(path.join(root, file), 'utf8')
      for (const pattern of IMPORT_PATTERNS) {
        pattern.lastIndex = 0
        let match: RegExpExecArray | null
        while ((match = pattern.exec(source))) {
          if (TYPE_ONLY.test(match[0])) continue
          const name = packageName(match[1])
          if (name && !declared.has(name) && !undeclared.has(name))
            undeclared.set(name, file)
        }
      }
    }

    expect(Object.fromEntries(undeclared)).toEqual({})
  })

  it('resolves every `#` self-import through the imports map', () => {
    // The package ships TypeScript source, so a consumer's compiler resolves
    // these specifiers itself. It reads `imports` (the repo's own tsconfig
    // `paths` is not published), and it does not add an extension or an
    // `index` segment on its own, so each pattern lists those forms.
    const unresolved = new Map<string, string>()

    for (const file of shippedFiles()) {
      const source = fs.readFileSync(path.join(root, file), 'utf8')
      for (const pattern of IMPORT_PATTERNS) {
        pattern.lastIndex = 0
        let match: RegExpExecArray | null
        while ((match = pattern.exec(source))) {
          const specifier = match[1]
          if (!specifier.startsWith('#')) continue
          if (resolveSelfImport(specifier)) continue
          if (!unresolved.has(specifier)) unresolved.set(specifier, file)
        }
      }
    }

    expect(Object.fromEntries(unresolved)).toEqual({})
  })

  it('lists the plain path first in every imports pattern', () => {
    // Node and Vite take the first entry in the array and do not check that the
    // file exists, so the plain path has to lead or `#components/Button/Button.vue`
    // resolves to `Button.vue.ts`. TypeScript does check, and falls through to
    // the `.ts` and `index.ts` forms it needs.
    for (const [pattern, targets] of Object.entries(pkg.imports)) {
      expect([pattern, targets[0]]).toEqual([
        pattern,
        pattern.replace('#', './src/'),
      ])
    }
  })

  it('names a file in the first target of every `#` self-import', () => {
    const unresolved = new Map<string, string>()

    for (const file of shippedFiles()) {
      const source = fs.readFileSync(path.join(root, file), 'utf8')
      for (const pattern of IMPORT_PATTERNS) {
        pattern.lastIndex = 0
        let match: RegExpExecArray | null
        while ((match = pattern.exec(source))) {
          const specifier = match[1]
          if (!specifier.startsWith('#')) continue
          const target = path.join(root, specifier.replace('#', './src/'))
          if (fs.existsSync(target) && fs.statSync(target).isFile()) continue
          if (!unresolved.has(specifier)) unresolved.set(specifier, file)
        }
      }
    }

    expect(Object.fromEntries(unresolved)).toEqual({})
  })

  it('keeps the packages it only imports at build time out of dependencies', () => {
    for (const name of ['vite', 'vitepress', 'tailwindcss']) {
      expect(pkg.dependencies[name]).toBeUndefined()
    }
  })
})
