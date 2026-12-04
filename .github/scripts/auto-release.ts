import { execFileSync } from 'node:child_process'
import { appendFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import {
  type ApiDifference,
  diffApiTables,
  parseApiTables,
} from '../../docs/scripts/api-tables'

// Decides whether auto-release.yml merges the release PR ("chore(release):
// version packages"). Merging it is the release: publish.yml publishes the
// new version as it does for a manual merge.
//
//   skip    no release PR, PR not current or not green, major or prerelease
//           (those stay manual), or fewer than MIN_CHANGESETS changesets and
//           fewer than MAX_DAYS days since the last release
//   review  the public API changed since the last release. Writes
//           api-diff.md for the PR comment. A human reviews and merges.
//   merge   the public API did not change
//
// The API is the committed api/exports.api.md and the `*.api.md` component
// tables (descriptions ignored), compared between tag v<current version> and
// main. CI keeps both in sync with the source on every PR.
//
// Outputs (to $GITHUB_OUTPUT): decision, pr, sha. The reason goes to
// $GITHUB_STEP_SUMMARY. Reads only: it changes nothing on GitHub.

const MIN_CHANGESETS = Number(env('MIN_CHANGESETS'))
const MAX_DAYS = Number(env('MAX_DAYS'))
const FORCE = process.env.FORCE === 'true'
const REVIEWER = env('REVIEWER')
const REPO = env('GITHUB_REPOSITORY')
const RELEASE_BRANCH = 'changeset-release/main'
const EXPORTS = 'api/exports.api.md'

const prs: { number: number; headRefOid: string }[] = JSON.parse(
  gh(
    'pr',
    'list',
    '--head',
    RELEASE_BRANCH,
    '--state',
    'open',
    '--json',
    'number,headRefOid',
  ),
)
if (!prs.length)
  done('skip', 'No release PR is open, so there are no changesets to release.')
const { number: pr, headRefOid: head } = prs[0]

git('fetch', '--quiet', '--tags', 'origin', 'main', `refs/pull/${pr}/head`)
const main = git('rev-parse', 'origin/main')
if (git('rev-parse', `${head}^`) !== main) {
  done(
    'skip',
    `#${pr} is not built on the latest main yet. Release PR workflow pending.`,
    pr,
  )
}

const checks: {
  name?: string
  context?: string
  conclusion?: string
  state?: string
}[] = JSON.parse(
  gh(
    'pr',
    'view',
    String(pr),
    '--json',
    'statusCheckRollup',
    '--jq',
    '.statusCheckRollup',
  ),
)
const notGreen = checks.filter(
  (check) =>
    !['SUCCESS', 'SKIPPED', 'NEUTRAL'].includes(
      check.conclusion || check.state || '',
    ),
)
if (notGreen.length) {
  const names = notGreen.map(
    (check) =>
      `${check.name ?? check.context} (${check.conclusion || check.state || 'pending'})`,
  )
  done('skip', `#${pr} checks are not all green: ${names.join(', ')}.`, pr)
}

const current = JSON.parse(git('show', `${main}:package.json`))
  .version as string
const next = JSON.parse(git('show', `${head}:package.json`)).version as string
if (
  next.includes('-') ||
  git('ls-tree', '--name-only', head, '.changeset/pre.json')
) {
  done('skip', `${next} is a prerelease. Release it by hand: merge #${pr}.`, pr)
}
if (major(next) !== major(current)) {
  done(
    'skip',
    `${current} → ${next} is a major release. Release it by hand: merge #${pr}.`,
    pr,
  )
}

const changesets = git(
  'diff',
  '--name-only',
  '--diff-filter=D',
  main,
  head,
  '--',
  '.changeset/*.md',
)
  .split('\n')
  .filter((file) => file && file !== '.changeset/README.md').length
const tag = `v${current}`
const released = Number(
  git('for-each-ref', `refs/tags/${tag}`, '--format=%(creatordate:unix)'),
)
if (!released) throw new Error(`Tag ${tag} of the current version is missing`)
const days = Math.floor((Date.now() / 1000 - released) / 86400)
const status = `#${pr}: ${current} → ${next}, ${changesets} changesets (min ${MIN_CHANGESETS}), ${days} days since ${tag} (max ${MAX_DAYS}).`
if (changesets < MIN_CHANGESETS && days < MAX_DAYS && !FORCE) {
  done('skip', `${status} Not due yet.`, pr)
}

const changes = [...exportChanges(tag, main), ...tableChanges(tag, main)]
const unchecked =
  show(tag, EXPORTS) === null
    ? `\n${EXPORTS} is not in ${tag}, so exports were not compared.`
    : ''
if (!changes.length) {
  done(
    'merge',
    `${status} No public API change since ${tag}. Merging.${unchecked}`,
    pr,
    head,
  )
}

const body = [
  '<!-- auto-release api review -->',
  `@${REVIEWER} this release changes the public API since ${tag}. Auto release is on hold.`,
  `Review the changes below. To release, merge this PR. To hold a change, revert it on main.${unchecked}`,
  '',
  '| Change | Introduced by |',
  '| --- | --- |',
  ...changes.map(
    (change) =>
      `| ${cell(change.text)} | ${change.prs.map((n) => `#${n}`).join(' ') || '?'} |`,
  ),
  '',
  `<sub>${status} Updated by [auto release](${env('GITHUB_SERVER_URL')}/${REPO}/actions/runs/${env('GITHUB_RUN_ID')}).</sub>`,
].join('\n')
writeFileSync('api-diff.md', truncate(body, 60000))
done(
  'review',
  `${status} ${changes.length} public API changes since ${tag}. Waiting for review.\n\n${body}`,
  pr,
)

type Change = { text: string; prs: number[] }

/** Export lines added, removed or changed, keyed by entry point and name. */
function exportChanges(base: string, target: string): Change[] {
  const before = readExports(base)
  if (!before) return []
  const diff = (
    a: Map<string, string>,
    b: Map<string, string>,
    key: string,
  ) => {
    if (a.get(key) === b.get(key)) return null
    if (!a.has(key)) return `added \`${key}\`: \`${b.get(key)}\``
    if (!b.has(key)) return `removed \`${key}\``
    return `changed \`${key}\`: \`${a.get(key)}\` → \`${b.get(key)}\``
  }
  const after = readExports(target)!
  const keys = [...new Set([...before.keys(), ...after.keys()])].sort()
  return keys
    .filter((key) => diff(before, after, key))
    .map((key) => ({
      text: diff(before, after, key)!,
      prs: introducedBy(base, target, EXPORTS, (from, to) => {
        const a = readExports(from) ?? new Map()
        return diff(a, readExports(to)!, key) !== null
      }),
    }))
}

/** `<entry> <name>` → `<kind> <type>`, or null when the file is missing. */
function readExports(ref: string): Map<string, string> | null {
  const text = show(ref, EXPORTS)
  if (text === null) return null
  const map = new Map<string, string>()
  let entry = ''
  for (const line of text.split('\n')) {
    if (line.startsWith('## ')) entry = line.slice(3)
    const match = line.match(/^(type|const|function|class) ([^:]+): (.*)$/)
    if (match) map.set(`${entry} ${match[2]}`, `${match[1]} ${match[3]}`)
  }
  return map
}

/** Component prop, emit, slot and exposed changes, without descriptions. */
function tableChanges(base: string, target: string): Change[] {
  const files = [...new Set([...apiFiles(base), ...apiFiles(target)])].sort()
  return files.flatMap((file) =>
    tableDiff(base, target, file).map((difference) => ({
      text: describeDifference(difference),
      prs: introducedBy(base, target, file, (from, to) =>
        tableDiff(from, to, file).some((other) =>
          sameChange(other, difference),
        ),
      ),
    })),
  )
}

function apiFiles(ref: string): string[] {
  return git('ls-tree', '-r', '--name-only', ref)
    .split('\n')
    .filter((file) => file.endsWith('.api.md') && file !== EXPORTS)
}

function tableDiff(
  base: string,
  target: string,
  file: string,
): ApiDifference[] {
  const folder = path.basename(path.dirname(file))
  const tables = (ref: string) => {
    const tables = parseApiTables(show(ref, file) ?? '', folder)
    for (const table of tables)
      for (const entry of table.entries) delete entry.fields.description
    return tables
  }
  return diffApiTables(tables(base), tables(target))
}

function describeDifference(difference: ApiDifference) {
  const subject = `${difference.component} ${difference.kind} \`${difference.name}\``
  if (difference.type === 'removed') return `removed ${subject}`
  if (difference.type === 'added') {
    const fields = Object.entries(difference.fields).map(
      ([field, value]) => `${field} \`${value}\``,
    )
    return `added ${subject}: ${fields.join(', ')}`
  }
  return `changed ${subject} ${difference.field}: \`${difference.committed ?? '(none)'}\` → \`${difference.current ?? '(none)'}\``
}

function sameChange(a: ApiDifference, b: ApiDifference) {
  return (
    a.component === b.component &&
    a.kind === b.kind &&
    a.name === b.name &&
    (a.type === 'changed' && b.type === 'changed'
      ? a.field === b.field
      : a.type === b.type)
  )
}

/**
 * The PRs of the first-parent commits on main between base and target that
 * touch `file` and make the change, as `changed(parent, commit)` tells.
 */
function introducedBy(
  base: string,
  target: string,
  file: string,
  changed: (from: string, to: string) => boolean,
): number[] {
  const commits = git(
    'log',
    '--first-parent',
    '--format=%H',
    `${base}..${target}`,
    '--',
    file,
  )
    .split('\n')
    .filter(Boolean)
  return [
    ...new Set(
      commits.filter((commit) => changed(`${commit}^`, commit)).flatMap(prOf),
    ),
  ]
}

function prOf(commit: string): number[] {
  const subject = git('log', '-1', '--format=%s', commit)
  const match =
    subject.match(/\(#(\d+)\)$/) ?? subject.match(/^Merge pull request #(\d+)/)
  if (match) return [Number(match[1])]
  return JSON.parse(
    gh('api', `repos/${REPO}/commits/${commit}/pulls`, '--jq', '[.[].number]'),
  )
}

function show(ref: string, file: string): string | null {
  try {
    return execFileSync('git', ['show', `${ref}:${file}`], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      maxBuffer: 1 << 28,
    })
  } catch {
    return null
  }
}

function cell(text: string) {
  return truncate(text, 400).replaceAll('|', '\\|').replaceAll('\n', ' ')
}

function truncate(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}

function major(version: string) {
  return Number(version.split('.')[0])
}

function git(...args: string[]) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    maxBuffer: 1 << 28,
  }).trim()
}

function gh(...args: string[]) {
  return execFileSync(
    'gh',
    [...args, ...(args[0] === 'api' ? [] : ['--repo', REPO])],
    { encoding: 'utf8' },
  ).trim()
}

function env(name: string) {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not set`)
  return value
}

function done(
  decision: string,
  reason: string,
  pr?: number,
  sha?: string,
): never {
  console.log(reason)
  const outputs = { decision, pr: pr ?? '', sha: sha ?? '' }
  if (process.env.GITHUB_OUTPUT) {
    appendFileSync(
      process.env.GITHUB_OUTPUT,
      Object.entries(outputs)
        .map(([k, v]) => `${k}=${v}\n`)
        .join(''),
    )
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(
      process.env.GITHUB_STEP_SUMMARY,
      `### Auto release: ${decision}\n\n${reason}\n`,
    )
  }
  process.exit(0)
}
