<script setup>
import { computed } from 'vue'
import { BottomSheet, Switch } from 'frappe-ui'
import { List, ListCell, ListRow } from 'frappe-ui/list'

// A phone's menu: a BottomSheet of rows, built from the same `options` a
// Dropdown takes (flat, or grouped as `{ group, options }`), so a desktop menu
// and its phone sheet share one list. A pick closes the sheet; a switch stays.
const props = defineProps({
  title: { type: String, default: '' },
  options: { type: Array, required: true },
})
const open = defineModel('open', { type: Boolean, default: false })

// Loose options sit together in one unlabeled group.
const groups = computed(() =>
  props.options.reduce((all, o) => {
    if (o.options) return [...all, o]
    const last = all[all.length - 1]
    if (last && !last.group && last.loose) last.options.push(o)
    else all.push({ group: '', loose: true, options: [o] })
    return all
  }, []),
)
const hasIcons = computed(() =>
  groups.value.some((g) => g.options.some((o) => o.icon || o.slots?.prefix)),
)

function pick(option) {
  if (option.disabled) return
  if (option.switch) return option.onClick?.(!option.switchValue)
  option.onClick?.()
  open.value = false
}
</script>

<template>
  <BottomSheet v-model:open="open" :title="title">
    <div class="px-2 pb-6">
      <div
        v-for="(g, i) in groups"
        :key="g.group || i"
        :class="i ? 'mt-2 border-t border-outline-gray-1 pt-2' : ''"
      >
        <p
          v-if="g.group && !g.hideLabel"
          class="px-3 pb-1 pt-3 text-sm text-ink-gray-5"
        >
          {{ g.group }}
        </p>
        <List>
          <ListRow
            v-for="o in g.options"
            :key="o.label"
            class="h-11 rounded-5"
            @click="pick(o)"
          >
            <ListCell>
              <component :is="o.slots.prefix" v-if="o.slots?.prefix" />
              <span
                v-else-if="hasIcons"
                :class="[
                  o.icon,
                  o.theme === 'red' ? 'text-ink-red-6' : 'text-ink-gray-5',
                ]"
                class="size-5 shrink-0"
                aria-hidden="true"
              />
            </ListCell>
            <ListCell>
              <span
                class="truncate text-lg"
                :class="
                  o.theme === 'red' ? 'text-ink-red-6' : 'text-ink-gray-8'
                "
              >
                {{ o.label }}
              </span>
            </ListCell>
            <ListCell class="justify-end gap-2">
              <component :is="o.slots.suffix" v-if="o.slots?.suffix" />
              <!-- The row is the button; the switch only shows its state. -->
              <Switch
                v-if="o.switch"
                :model-value="o.switchValue"
                class="pointer-events-none"
                tabindex="-1"
                aria-hidden="true"
              />
              <span
                v-else-if="o.selected"
                class="lucide-check size-4 text-ink-gray-7"
                aria-hidden="true"
              />
            </ListCell>
          </ListRow>
        </List>
      </div>
    </div>
  </BottomSheet>
</template>
