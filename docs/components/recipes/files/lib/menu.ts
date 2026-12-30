import type { DriveNode } from './files'
import type { ParentContext } from './types'

export interface Handlers {
  open(n: DriveNode): void
  openTab(n: DriveNode): void
  showInFolder(n: DriveNode): void
  share(n: DriveNode): void
  copyLink(n: DriveNode): void
  download(n: DriveNode): void
  details(n: DriveNode): void
  rename(n: DriveNode): void
  move(n: DriveNode): void
  copy(n: DriveNode): void
  toggleStar(n: DriveNode): void
  select(n: DriveNode): void
  removeRecent(n: DriveNode): void
  trash(n: DriveNode): void
  restore(n: DriveNode): void
  purge(n: DriveNode): void
}

/** What a person may do with one item, from its role and its trash state. */
export function can(n: DriveNode) {
  const trashed = n.state === 'Trashed'
  if (trashed) {
    return {
      rename: false,
      move: false,
      trash: false,
      share: false,
      copy: false,
      copyLink: false,
      star: false,
      download: n.kind === 'file',
      restore: n.trashRoot && n.role >= 40,
      purge: n.trashRoot && n.role >= 50,
    }
  }
  return {
    rename: n.role >= 40,
    move: n.role >= 40,
    trash: n.role >= 40,
    share: n.role >= 50,
    copy: true,
    copyLink: true,
    star: true,
    download: n.kind !== 'link',
    restore: false,
    purge: false,
  }
}

export function rowMenu(n: DriveNode, ctx: ParentContext, h: Handlers) {
  const c = can(n)
  const trashed = n.state === 'Trashed'
  const away =
    ctx.destination === 'recent' ||
    ctx.destination === 'starred' ||
    ctx.searching
  const open = [
    !trashed && {
      label: n.kind === 'folder' ? 'Open' : 'Open',
      icon: 'lucide-arrow-up-right',
      onClick: () => h.open(n),
    },
    !trashed && {
      label: 'Open in new tab',
      icon: 'lucide-external-link',
      onClick: () => h.openTab(n),
    },
    !trashed &&
      away && {
        label: 'Show in folder',
        icon: 'lucide-folder-search',
        onClick: () => h.showInFolder(n),
      },
    c.share && {
      label: 'Share',
      icon: 'lucide-share-2',
      onClick: () => h.share(n),
    },
    c.copyLink && {
      label: 'Copy link',
      icon: 'lucide-link',
      onClick: () => h.copyLink(n),
    },
    c.download && {
      label: 'Download',
      icon: 'lucide-download',
      onClick: () => h.download(n),
    },
    !trashed && {
      label: 'Details',
      icon: 'lucide-info',
      onClick: () => h.details(n),
    },
  ].filter(Boolean) as any[]
  const organize = [
    c.rename && {
      label: 'Rename',
      icon: 'lucide-pencil',
      onClick: () => h.rename(n),
    },
    c.move && {
      label: 'Move',
      icon: 'lucide-folder-input',
      onClick: () => h.move(n),
    },
    c.copy && {
      label: 'Make a copy',
      icon: 'lucide-copy',
      onClick: () => h.copy(n),
    },
    c.star && {
      label: n.favourite ? 'Unstar' : 'Star',
      icon: 'lucide-star',
      onClick: () => h.toggleStar(n),
    },
  ].filter(Boolean) as any[]
  const select = [
    {
      label: 'Select',
      icon: 'lucide-square-check',
      onClick: () => h.select(n),
    },
    ctx.destination === 'recent' &&
      !trashed && {
        label: 'Remove from Recent',
        icon: 'lucide-list-x',
        onClick: () => h.removeRecent(n),
      },
  ].filter(Boolean) as any[]
  const bin = [
    c.trash && {
      label: 'Move to trash',
      icon: 'lucide-trash-2',
      theme: 'red',
      onClick: () => h.trash(n),
    },
    c.restore && {
      label: 'Restore',
      icon: 'lucide-undo-2',
      onClick: () => h.restore(n),
    },
    c.purge && {
      label: 'Delete forever',
      icon: 'lucide-trash-2',
      theme: 'red',
      onClick: () => h.purge(n),
    },
  ].filter(Boolean) as any[]
  return [
    { group: 'Open', hideLabel: true, options: open },
    { group: 'Organize', hideLabel: true, options: organize },
    { group: 'Select', hideLabel: true, options: select },
    { group: 'Trash', hideLabel: true, options: bin },
  ].filter((g) => g.options.length)
}
