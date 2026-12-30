// The account's notifications and the mailbox's own settings tab, shared by the
// sidebar's foot and the phone's sheets.
export const notifications = [
  {
    actor: 'Priya Nair',
    verb: 'mentioned you in',
    target: 'Launch checklist',
    time: '6m ago',
    icon: 'lucide-at-sign',
    unread: true,
  },
  {
    actor: 'Sam Rivera',
    verb: 'shared',
    target: 'Roadmap review notes',
    time: '1h ago',
    icon: 'lucide-share-2',
    unread: true,
  },
  {
    actor: 'Ana Costa',
    verb: 'accepted your invite to',
    target: 'Design sync, Thursday',
    time: '3h ago',
    icon: 'lucide-calendar-check',
  },
  {
    actor: 'Keiko Tanaka',
    verb: 'forwarded',
    target: 'Press kit draft',
    time: 'Yesterday',
    icon: 'lucide-forward',
  },
  {
    actor: 'Joel Sutter',
    verb: 'reacted to your reply in',
    target: 'Invoice 2041',
    time: 'Yesterday',
    icon: 'lucide-smile',
  },
]
export const mailSettings = {
  group: 'Mail',
  label: 'Mailbox',
  icon: 'lucide-mail',
  title: 'Mailbox',
  rows: [
    {
      title: 'Undo send',
      description: 'How long a sent message can be taken back.',
      value: '10',
      options: [
        { label: '5 seconds', value: '5' },
        { label: '10 seconds', value: '10' },
        { label: '30 seconds', value: '30' },
      ],
    },
    {
      title: 'Group by conversation',
      description: 'Show replies together in one thread.',
      value: true,
    },
    {
      title: 'Desktop notifications',
      description: 'Tell me when new mail arrives.',
      value: false,
    },
  ],
}
