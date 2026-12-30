<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Skeleton, Tooltip } from 'frappe-ui'
import { nodeIcon, nodeTint, type DriveNode } from '../lib/files'
import StarredIcon from './StarredIcon.vue'

// Suite's grid card: a 1.7 ratio card with the file type icon (or a thumbnail) on top, then the
// name with a star, then a small meta line. The checkbox and the actions menu come in through
// the `actions` slot and sit over the card.
defineOptions({ inheritAttrs: false })

const props = defineProps<{
  node: Pick<
    DriveNode,
    'id' | 'title' | 'kind' | 'mime' | 'preview' | 'favourite'
  >
  meta?: string
  selected?: boolean
  iconClass?: any
  titleLink?: Record<string, any>
  // Loading: the same card with bars where the icon, name and date go.
  ghost?: boolean
  ghostWidth?: string
}>()
const BAR = '[div&]:bg-surface-gray-2 motion-reduce:animate-none'

// The thumbnail stays hidden until it has painted, so the icon never flashes away to nothing.
const painted = ref(false)
const failed = ref(false)
watch(
  () => props.node.preview,
  () => {
    painted.value = false
    failed.value = false
  },
)
const previewUrl = computed(() =>
  failed.value ? undefined : props.node.preview,
)
const onImage = computed(() => !!previewUrl.value && painted.value)
const isDocument = computed(() => props.node.mime === 'application/pdf')
</script>

<template>
  <div class="group/card relative flex w-full min-w-0 select-none">
    <button
      type="button"
      v-bind="$attrs"
      :disabled="ghost"
      class="relative flex aspect-[1.7] w-full min-w-0 flex-col items-start gap-3 overflow-hidden rounded-5 border p-3 text-start transition-colors focus-visible:focus-ring"
      :class="
        ghost
          ? 'cursor-default border-outline-gray-1 bg-surface-elevation-1'
          : selected
            ? 'border-outline-gray-3 bg-surface-gray-2'
            : 'border-outline-gray-1 bg-surface-elevation-1 group-hover/card:border-outline-gray-3'
      "
    >
      <span
        class="relative -mx-3 -mt-3 min-h-0 w-[calc(100%+1.5rem)] flex-1 px-3 pt-3"
      >
        <img
          v-if="previewUrl"
          :src="previewUrl"
          alt=""
          loading="lazy"
          decoding="async"
          class="absolute inset-0 size-full border-b border-outline-gray-1 object-cover"
          :class="[
            onImage ? 'opacity-100' : 'opacity-0',
            isDocument && 'object-top',
          ]"
          @load="painted = true"
          @error="failed = true"
        />
        <Skeleton
          v-if="ghost"
          class="relative block size-4.5 rounded-1"
          :class="BAR"
        />
        <span
          v-else
          class="relative block size-4.5"
          :class="[
            nodeIcon(node),
            nodeTint(node),
            onImage && 'invisible',
            iconClass,
          ]"
          aria-hidden="true"
        />
      </span>
      <span class="relative flex w-full min-w-0 flex-col gap-0.5">
        <span v-if="ghost" class="block w-full text-base-medium"
          ><Skeleton
            class="inline-block h-3 rounded-1 align-middle"
            :class="[BAR, ghostWidth ?? 'w-3/5']"
        /></span>
        <span v-else class="flex w-full min-w-0 items-center">
          <Tooltip :text="node.title">
            <a
              v-if="titleLink"
              v-bind="titleLink"
              class="truncate text-base-medium text-ink-gray-8"
              data-card-title
              >{{ node.title }}</a
            >
            <span
              v-else
              class="truncate text-base-medium text-ink-gray-8"
              data-card-title
              >{{ node.title }}</span
            >
          </Tooltip>
          <StarredIcon v-if="node.favourite" class="ml-1.5 size-3.5 shrink-0" />
        </span>
        <span v-if="ghost" class="block w-full text-xs"
          ><Skeleton
            class="inline-block h-2.5 w-1/3 rounded-1 align-middle"
            :class="BAR"
        /></span>
        <span
          v-else
          class="flex min-w-0 items-center gap-1 text-xs text-ink-gray-5"
        >
          <slot name="meta"
            ><span class="truncate">{{ meta }}</span></slot
          >
        </span>
      </span>
      <slot />
    </button>
    <slot name="actions" :on-image="onImage" />
  </div>
</template>
