// The Tasks tab of the settings dialog, shared by the sidebar's foot and the phone's account sheet.
export const taskSettings = {
  group: 'Workspace',
  label: 'Tasks',
  icon: 'lucide-list-todo',
  title: 'Tasks',
  rows: [
    {
      title: 'Default view',
      description: 'What the sidebar opens on.',
      value: 'My tasks',
      options: [
        { label: 'My tasks', value: 'My tasks' },
        { label: 'Last project', value: 'Last project' },
      ],
    },
    {
      title: 'Show completed tasks',
      description: 'Keep done and canceled tasks in the list.',
      value: false,
    },
    {
      title: 'Due date reminders',
      description: 'Email a reminder the morning a task is due.',
      value: true,
    },
  ],
}
