import path from 'path'
import fs from 'fs'

export function getConfig() {
  let configPath = path.join(process.cwd(), 'frappeui.json')
  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath))
  }
}

export function getCommonSiteConfig() {
  const benchPath = findBenchPath()
  if (!benchPath) {
    return null
  }

  let configPath = path.join(benchPath, 'sites', 'common_site_config.json')
  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath))
  }

  return null
}

const warnedBenchPaths = new Set()

export function findBenchPath() {
  let currentDir = path.resolve('.')
  while (currentDir !== path.dirname(currentDir)) {
    if (isBench(currentDir)) {
      return currentDir
    }
    currentDir = path.dirname(currentDir)
  }

  // An app linked into apps/ from elsewhere has no bench above it. Tools that
  // link it, such as `pilot dev`, set FRAPPE_BENCH_PATH to the bench.
  if (process.env.FRAPPE_BENCH_PATH) {
    const benchPath = path.resolve(process.env.FRAPPE_BENCH_PATH)
    if (!isBench(benchPath) && !warnedBenchPaths.has(benchPath)) {
      warnedBenchPaths.add(benchPath)
      console.warn(
        `FRAPPE_BENCH_PATH is ${benchPath}, which has no apps/ and sites/ folders`,
      )
    }
    return benchPath
  }
  return null
}

export function findAppsFolder() {
  const benchPath = findBenchPath()
  if (!benchPath) {
    return null
  }

  return path.join(benchPath, 'apps')
}

export function findAppName() {
  const appsFolder = findAppsFolder()
  if (!appsFolder) {
    return null
  }

  // Walk up from cwd until we find a directory whose parent is the apps folder
  let currentDir = path.resolve('.')
  while (currentDir !== path.dirname(currentDir)) {
    const parent = path.dirname(currentDir)
    if (path.resolve(parent) === path.resolve(appsFolder)) {
      return path.basename(currentDir)
    }
    currentDir = parent
  }

  return findLinkedAppName(appsFolder)
}

// Finds an app symlinked into apps/ from another folder by comparing real paths.
function findLinkedAppName(appsFolder) {
  let names
  try {
    names = fs.readdirSync(appsFolder)
  } catch {
    return null
  }

  const apps = new Map(
    names.map((name) => [realPath(path.join(appsFolder, name)), name]),
  )
  let currentDir = realPath(path.resolve('.'))
  while (currentDir !== path.dirname(currentDir)) {
    if (apps.has(currentDir)) {
      return apps.get(currentDir)
    }
    currentDir = path.dirname(currentDir)
  }

  return null
}

function isBench(dir) {
  return (
    fs.existsSync(path.join(dir, 'sites')) &&
    fs.existsSync(path.join(dir, 'apps'))
  )
}

function realPath(filePath) {
  try {
    return fs.realpathSync(filePath)
  } catch {
    return filePath
  }
}

export async function getInstalledAppSites(appName) {
  const { execFile } = await import('node:child_process')
  const { promisify } = await import('node:util')
  const execFileAsync = promisify(execFile)

  const benchPath = findBenchPath()
  if (!benchPath) {
    return []
  }

  // `bench --site all list-apps` stops at the first site it cannot open, so
  // ask each site on its own, a few at a time, and skip the ones that fail.
  const sites = findSites(benchPath)
  const queue = [...sites]
  const found = []
  let answered = 0
  let firstError

  async function askNextSites() {
    for (let site = queue.shift(); site; site = queue.shift()) {
      try {
        const { stdout } = await execFileAsync(
          'bench',
          ['--site', site, 'list-apps', '--format', 'json'],
          { cwd: benchPath },
        )
        // bench can print WARN lines on stdout before the JSON
        const apps = JSON.parse(stdout.slice(stdout.indexOf('{')))[site]
        answered++
        if (Array.isArray(apps) && apps.includes(appName)) found.push(site)
      } catch (error) {
        firstError ??= error
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(4, sites.length) }, askNextSites),
  )

  if (sites.length && !answered) {
    const message =
      firstError instanceof Error ? firstError.message : String(firstError)
    console.warn(`Could not list the apps of any site: ${message}`)
  }

  return found.sort()
}

// Lists sites the way frappe.utils.get_sites() does: each folder in sites/,
// not a symlink, that has a site_config.json.
function findSites(benchPath) {
  const sitesPath = path.join(benchPath, 'sites')
  let names
  try {
    names = fs.readdirSync(sitesPath)
  } catch {
    return []
  }

  return names
    .filter((name) => {
      const sitePath = path.join(sitesPath, name)
      try {
        return (
          fs.statSync(sitePath).isDirectory() &&
          !fs.lstatSync(sitePath).isSymbolicLink() &&
          fs.existsSync(path.join(sitePath, 'site_config.json'))
        )
      } catch {
        return false
      }
    })
    .sort()
}
