import { can } from './menu'
import type { DriveNode } from './files'

export interface FileMenuHandlers {
  copyLink(): void
  details(): void
  uploadVersion?(): void
  rename(): void
  move(): void
  copy(): void
  star(): void
  trash(): void
  restore(): void
  purge(): void
  panels?: { label: string; icon: string; selected: boolean; onClick(): void }[]
}

export function fileMenu(n: DriveNode, h: FileMenuHandlers) {
  const c = can(n)
  const trashed = n.state === 'Trashed'
  const groups = [
    {
      group: 'Link',
      hideLabel: true,
      options: [
        !trashed && {
          label: 'Copy link',
          icon: 'lucide-link',
          onClick: h.copyLink,
        },
        !trashed && {
          label: 'Details',
          icon: 'lucide-info',
          onClick: h.details,
        },
      ],
    },
    {
      group: 'Panels',
      hideLabel: true,
      options: (h.panels ?? []).map((p) => ({ ...p })),
    },
    {
      group: 'Version',
      hideLabel: true,
      options: [
        h.uploadVersion &&
          c.rename && {
            label: 'Upload new version',
            icon: 'lucide-upload',
            onClick: h.uploadVersion,
          },
      ],
    },
    {
      group: 'Organize',
      hideLabel: true,
      options: [
        c.rename && {
          label: 'Rename',
          icon: 'lucide-pencil',
          onClick: h.rename,
        },
        c.move && {
          label: 'Move',
          icon: 'lucide-folder-input',
          onClick: h.move,
        },
        c.copy && {
          label: 'Make a copy',
          icon: 'lucide-copy',
          onClick: h.copy,
        },
        c.star && {
          label: n.favourite ? 'Unstar' : 'Star',
          icon: 'lucide-star',
          onClick: h.star,
        },
      ],
    },
    {
      group: 'Trash',
      hideLabel: true,
      options: [
        c.trash && {
          label: 'Move to trash',
          icon: 'lucide-trash-2',
          theme: 'red',
          onClick: h.trash,
        },
        c.restore && {
          label: 'Restore',
          icon: 'lucide-undo-2',
          onClick: h.restore,
        },
        c.purge && {
          label: 'Delete forever',
          icon: 'lucide-trash-2',
          theme: 'red',
          onClick: h.purge,
        },
      ],
    },
  ]
  return groups
    .map((g) => ({ ...g, options: (g.options as any[]).filter(Boolean) }))
    .filter((g) => g.options.length)
}
