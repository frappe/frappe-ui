<script setup>
import { Avatar } from 'frappe-ui'
import { List, ListCell, ListRow, ListRows } from 'frappe-ui/list'

// The notification rows, shared by the sidebar's popover and the phone's sheet.
// [{ actor, image, verb, target, time, icon, read }]
defineProps({ items: { type: Array, required: true } })
const emit = defineEmits(['open'])
</script>

<template>
  <List :row-height="76" class="list-row-px-3">
    <ListRows :items="items" v-slot="{ item }">
      <ListRow @click="emit('open', item)">
        <ListCell>
          <span class="relative">
            <Avatar size="lg" :label="item.actor" :image="item.image" />
            <span
              class="absolute -bottom-1 -right-1 flex size-[18px] items-center justify-center rounded-full bg-surface-base"
              aria-hidden="true"
            >
              <span :class="item.icon" class="size-3 text-ink-gray-6" />
            </span>
          </span>
        </ListCell>
        <ListCell class="min-w-0">
          <div class="min-w-0 flex-1 space-y-1 text-left">
            <p class="line-clamp-2 break-words text-p-base text-ink-gray-7">
              <span class="text-base-medium text-ink-gray-8">{{
                item.actor
              }}</span>
              {{ item.verb }}
              <span class="text-base-medium text-ink-gray-8">{{
                item.target
              }}</span>
            </p>
            <p class="text-xs text-ink-gray-5">{{ item.time }}</p>
          </div>
        </ListCell>
        <ListCell class="w-2 justify-end">
          <span
            v-if="!item.read"
            class="size-2 rounded-full bg-surface-amber-7"
            role="img"
            aria-label="Unread"
          />
        </ListCell>
      </ListRow>
    </ListRows>
  </List>
</template>
