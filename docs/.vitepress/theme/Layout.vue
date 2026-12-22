<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { useData } from 'vitepress'
import { FrappeUIProvider, Badge } from 'frappe-ui'
import { theme as DocsTheme, Navbar } from 'frappe-ui/vitepress'
import { getRecipe } from '@/components/recipes'
import { getStoryDemo } from '@/components/story-demos'

const { frontmatter, params } = useData()
// Reuse the shared prose layout; its header and sidebar come from the theme.
const SharedLayout = DocsTheme.Layout
// Branch badge (set via vite define in the docs config) — a frappe-ui-only
// showcase extra slotted into the header actions.
const devBranch = typeof __DEV_BRANCH__ !== 'undefined' ? __DEV_BRANCH__ : ''

// Chrome-less recipe demo target (/recipes/demo/<slug>) — rendered
// full-screen for RecipeExample iframes and "open full screen". The pages come
// from a single dynamic route (demo/[slug].md), so the slug is the route param.
const recipeDemo = computed(() =>
  frontmatter.value.layout === 'recipe-demo'
    ? getRecipe(params.value?.slug)
    : undefined,
)

// Chrome-less story target (/demo/<slug>) for PhoneFrame iframes: one story at
// its natural height, so the frame can size itself to it.
const storyDemo = computed(() =>
  frontmatter.value.layout === 'story-demo'
    ? getStoryDemo(params.value?.slug)
    : undefined,
)

// Demos load with the theme bootstrapped from localStorage, but the parent
// page's theme toggle only touches its own document. `storage` fires in the
// embedding iframes (same origin, different browsing context), so demos follow
// live toggles too.
const osIsDark = () =>
  window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)')

// A preference of `system` is stored as `system` or not stored at all; only
// `light` and `dark` mean anything to the CSS, so resolve before stamping.
function applyTheme(preference: string | null) {
  const resolved = preference ?? (osIsDark()?.matches ? 'dark' : 'light')
  document.documentElement.setAttribute('data-theme', resolved)
}

function storedTheme() {
  const stored = localStorage.getItem('theme')
  return stored === 'light' || stored === 'dark' ? stored : null
}

function syncThemeFromStorage(e: StorageEvent) {
  if (e.key !== 'theme' || !e.newValue) return
  applyTheme(
    e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null,
  )
}

// On `system` the parent repaints from its own media listener and writes no
// storage, so nothing reaches the iframe. Watch the OS here too, and only
// while no explicit preference is stored.
function syncThemeFromOS() {
  if (!storedTheme()) applyTheme(null)
}

let osQuery: MediaQueryList | null | undefined
onMounted(() => {
  if (!recipeDemo.value && !storyDemo.value) return
  window.addEventListener('storage', syncThemeFromStorage)
  osQuery = osIsDark()
  osQuery?.addEventListener('change', syncThemeFromOS)
})
onBeforeUnmount(() => {
  window.removeEventListener('storage', syncThemeFromStorage)
  osQuery?.removeEventListener('change', syncThemeFromOS)
})
</script>

<template>
  <FrappeUIProvider v-if="recipeDemo">
    <div class="h-screen w-full overflow-hidden bg-surface-base">
      <!-- Always client-only. These are full-screen interactive app shells, not
           indexed content — SSR buys them no SEO/first-paint, and SSG renders
           the async recipe components concurrently in one worker, bleeding
           markup between pages (a stray class from another recipe lands on this
           one's DOM and hydration keeps it, breaking the layout). Rendering on
           the client sidesteps that entirely; the `csr` flag is now moot. -->
      <ClientOnly>
        <component :is="recipeDemo.component" />
      </ClientOnly>
    </div>
  </FrappeUIProvider>

  <FrappeUIProvider v-else-if="storyDemo">
    <div data-story-demo class="w-full bg-surface-base px-2 py-3">
      <ClientOnly>
        <component :is="storyDemo" />
      </ClientOnly>
    </div>
  </FrappeUIProvider>

  <!-- Recipes homepage: full-width Navbar, no doc sidebar. -->
  <FrappeUIProvider v-else-if="frontmatter.layout === 'recipes'">
    <div class="flex h-full w-full flex-1 flex-col justify-between">
      <Navbar>
        <template #actions>
          <Badge
            v-if="devBranch"
            :title="`git branch: ${devBranch}`"
            theme="amber"
            variant="outline"
            class="hidden md:flex"
          >
            <template #prefix><span class="lucide-git-branch" /></template>
            {{ devBranch }}
          </Badge>
        </template>
      </Navbar>

      <div class="flex-1 p-4 sm:p-5 lg:py-10">
        <main class="mx-auto w-full max-w-7xl">
          <Content
            as="article"
            class="prose prose-v3 prose-p:mb-4 text-[15px] !max-w-none"
          />
        </main>
      </div>
    </div>
  </FrappeUIProvider>

  <!-- Doc pages: shared layout (sidebar + header + content) with the dev
       badge added to the header. -->
  <component :is="SharedLayout" v-else>
    <template #actions>
      <Badge
        v-if="devBranch"
        :title="`git branch: ${devBranch}`"
        theme="amber"
        variant="outline"
        class="hidden md:flex"
      >
        <template #prefix><span class="lucide-git-branch" /></template>
        {{ devBranch }}
      </Badge>
    </template>
  </component>
</template>
