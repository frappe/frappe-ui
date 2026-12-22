import { defineAsyncComponent, type Component } from 'vue'
import { storyDemoSlugs } from './slugs'

// Stories a docs page renders in a phone-width iframe (see PhoneFrame.vue).
const storyDemos: Record<string, Component> = {
  'list-responsive': defineAsyncComponent(
    () => import('@molecules/list/stories/Responsive.vue'),
  ),
}

if (
  Object.keys(storyDemos).length !== storyDemoSlugs.length ||
  storyDemoSlugs.some((slug) => !(slug in storyDemos))
) {
  throw new Error('story demos and slugs.ts are out of sync')
}

export function getStoryDemo(slug: string | undefined) {
  return slug ? storyDemos[slug] : undefined
}
