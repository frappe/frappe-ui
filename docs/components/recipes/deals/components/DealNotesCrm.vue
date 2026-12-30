<script setup>
import { useMediaQuery } from '@vueuse/core'
import { Avatar, Button, Tooltip } from 'frappe-ui'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import { imageOf } from '../lib/deals'
import { plainText } from '../lib/dealItems'
import DealItemsEmpty from './DealItemsEmpty.vue'

// The deal's notes as CRM's Notes tab draws them: a two-column grid of cards. A card holds the title, the content
// clamped to five lines, and a footer with the author and how long ago. A click
// anywhere on the card opens it in the dialog; the menu sits above that.
const props = defineProps({ notes: { type: Array, required: true } })
const emit = defineEmits(['open', 'remove'])
const narrow = useMediaQuery('(max-width: 639px)')
const menu = (note) => [
  { label: 'Edit', icon: 'lucide-pencil', onClick: () => emit('open', note) },
  {
    label: 'Delete',
    icon: 'lucide-trash-2',
    theme: 'red',
    onClick: () => emit('remove', note),
  },
]
</script>

<template>
  <section>
    <DealItemsEmpty v-if="!notes.length" copy="No notes on this deal yet." />
    <template v-else>
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <article
          v-for="n in notes"
          :key="n.id"
          class="group relative flex min-w-0 flex-col gap-2 rounded-5 border border-outline-gray-2 bg-surface-base p-4 hover:border-outline-gray-3"
        >
          <button
            type="button"
            class="absolute inset-0 rounded-5"
            :aria-label="`Open ${n.title}`"
            @click="emit('open', n)"
          />
          <h3
            class="min-w-0 break-words pe-8 text-base-medium text-ink-gray-9 line-clamp-2 max-sm:pe-10"
          >
            {{ n.title }}
          </h3>
          <p
            v-if="n.content"
            class="line-clamp-5 whitespace-pre-line break-words text-p-base text-ink-gray-7"
          >
            {{ plainText(n.content) }}
          </p>
          <div class="mt-auto flex items-center justify-between gap-3 pt-2">
            <span class="relative flex">
              <Tooltip :text="n.author">
                <Avatar
                  :image="imageOf(n.author)"
                  :label="n.author"
                  size="sm"
                />
              </Tooltip>
            </span>
            <span class="shrink-0 text-sm text-ink-gray-5">{{ n.time }}</span>
          </div>
          <div class="absolute end-2 top-2 flex max-sm:end-1 max-sm:top-1">
            <PhoneDropdown :options="menu(n)" align="end">
              <Button
                variant="ghost"
                icon="lucide-ellipsis"
                :size="narrow ? 'lg' : undefined"
                :aria-label="`More actions for ${n.title}`"
              />
            </PhoneDropdown>
          </div>
        </article>
      </div>
    </template>
  </section>
</template>
