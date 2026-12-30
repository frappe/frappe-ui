import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { execFile } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { findAppName, findBenchPath, getInstalledAppSites } from './utils.js'

vi.mock('node:child_process', () => ({ execFile: vi.fn() }))

let root: string

beforeEach(() => {
  vi.stubEnv('FRAPPE_BENCH_PATH', '')
  root = realpathSync(mkdtempSync(join(tmpdir(), 'frappe-ui-bench-')))
  mkdirSync(join(root, 'bench', 'sites'), { recursive: true })
  mkdirSync(join(root, 'bench', 'apps', 'helpdesk', 'frontend'), {
    recursive: true,
  })
  mkdirSync(join(root, 'projects', 'gameplan', 'frontend'), { recursive: true })
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
  rmSync(root, { recursive: true, force: true })
})

function runIn(dir: string) {
  vi.spyOn(process, 'cwd').mockReturnValue(dir)
}

describe('bench lookup', () => {
  it('finds an app that lives inside the bench', () => {
    runIn(join(root, 'bench', 'apps', 'helpdesk', 'frontend'))

    expect(findBenchPath()).toBe(join(root, 'bench'))
    expect(findAppName()).toBe('helpdesk')
  })

  it('finds an app linked into the bench from outside it', () => {
    symlinkSync(
      join(root, 'projects', 'gameplan'),
      join(root, 'bench', 'apps', 'gameplan'),
    )
    vi.stubEnv('FRAPPE_BENCH_PATH', join(root, 'bench'))
    runIn(join(root, 'projects', 'gameplan', 'frontend'))

    expect(findBenchPath()).toBe(join(root, 'bench'))
    expect(findAppName()).toBe('gameplan')
  })

  it('prefers the bench above the app to FRAPPE_BENCH_PATH', () => {
    mkdirSync(join(root, 'other-bench', 'apps', 'helpdesk'), {
      recursive: true,
    })
    mkdirSync(join(root, 'other-bench', 'sites'))
    vi.stubEnv('FRAPPE_BENCH_PATH', join(root, 'other-bench'))
    runIn(join(root, 'bench', 'apps', 'helpdesk', 'frontend'))

    expect(findBenchPath()).toBe(join(root, 'bench'))
    expect(findAppName()).toBe('helpdesk')
  })

  it('warns once and finds no app when FRAPPE_BENCH_PATH is not a bench', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    vi.stubEnv('FRAPPE_BENCH_PATH', join(root, 'projects'))
    runIn(join(root, 'projects', 'gameplan', 'frontend'))

    expect(findBenchPath()).toBe(join(root, 'projects'))
    expect(findAppName()).toBeNull()
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it('finds nothing outside a bench', () => {
    runIn(join(root, 'projects', 'gameplan', 'frontend'))

    expect(findBenchPath()).toBeNull()
    expect(findAppName()).toBeNull()
  })
})

describe('getInstalledAppSites', () => {
  function addSite(name: string) {
    mkdirSync(join(root, 'bench', 'sites', name))
    writeFileSync(join(root, 'bench', 'sites', name, 'site_config.json'), '{}')
  }

  function benchListsApps(
    appsBySite: Record<string, string[]>,
    { before = '' } = {},
  ) {
    vi.mocked(execFile).mockImplementation(((...args: unknown[]) => {
      const site = (args[1] as string[])[1]
      const done = args.at(-1) as (error: Error | null, out?: object) => void
      if (!appsBySite[site]) {
        done(new Error(`Could not connect to ${site}`))
      } else {
        const json = JSON.stringify({ [site]: appsBySite[site] }, null, 1)
        done(null, { stdout: before + json + '\n' })
      }
    }) as typeof execFile)
  }

  beforeEach(() => {
    vi.mocked(execFile).mockReset()
    runIn(join(root, 'bench', 'apps', 'helpdesk', 'frontend'))
  })

  it('lists the sites that have the app and skips sites that fail', async () => {
    addSite('b.localhost')
    addSite('a.localhost')
    addSite('broken.localhost')
    benchListsApps({
      'a.localhost': ['frappe', 'helpdesk'],
      'b.localhost': ['frappe', 'helpdesk'],
    })

    expect(await getInstalledAppSites('helpdesk')).toEqual([
      'a.localhost',
      'b.localhost',
    ])
    expect(await getInstalledAppSites('crm')).toEqual([])
  })

  it('reads the JSON when bench prints a warning before it', async () => {
    addSite('a.localhost')
    benchListsApps(
      { 'a.localhost': ['frappe', 'helpdesk'] },
      { before: 'WARN: bench is installed in editable mode!\n' },
    )

    expect(await getInstalledAppSites('helpdesk')).toEqual(['a.localhost'])
  })

  it('warns once when no site can be asked', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    addSite('a.localhost')
    addSite('b.localhost')
    benchListsApps({})

    expect(await getInstalledAppSites('helpdesk')).toEqual([])
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0][0]).toContain(
      'Could not list the apps of any site',
    )
    warn.mockRestore()
  })

  it('asks only folders with a site_config.json that are not links', async () => {
    addSite('helpdesk.localhost')
    mkdirSync(join(root, 'bench', 'sites', 'assets'))
    writeFileSync(join(root, 'bench', 'sites', 'common_site_config.json'), '{}')
    symlinkSync(
      join(root, 'bench', 'sites', 'helpdesk.localhost'),
      join(root, 'bench', 'sites', 'linked.localhost'),
      'junction',
    )
    benchListsApps({ 'helpdesk.localhost': ['frappe', 'helpdesk'] })

    expect(await getInstalledAppSites('helpdesk')).toEqual([
      'helpdesk.localhost',
    ])
    expect(execFile).toHaveBeenCalledTimes(1)
    expect(execFile).toHaveBeenCalledWith(
      'bench',
      ['--site', 'helpdesk.localhost', 'list-apps', '--format', 'json'],
      { cwd: join(root, 'bench') },
      expect.any(Function),
    )
  })
})
