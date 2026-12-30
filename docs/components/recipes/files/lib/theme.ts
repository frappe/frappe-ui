import { computed, h } from 'vue'
import { useColorScheme } from 'frappe-ui'

const themes = [
  { label: 'Light', value: 'light', icon: 'lucide-sun' },
  { label: 'Dark', value: 'dark', icon: 'lucide-moon' },
  { label: 'System', value: 'system', icon: 'lucide-monitor' },
] as const

export function useThemeMenu() {
  const { colorScheme, setColorScheme } = useColorScheme()
  return computed(() => ({
    label: 'Theme',
    icon: 'lucide-sun-moon',
    submenu: themes.map((t) => ({
      label: t.label,
      icon: t.icon,
      selected: colorScheme.value === t.value,
      slots: {
        suffix: ({ selected }: { selected: boolean }) =>
          selected
            ? h('span', {
                class: 'lucide-check size-4 shrink-0 text-ink-gray-7',
              })
            : null,
      },
      onClick: () => setColorScheme(t.value),
    })),
  }))
}
