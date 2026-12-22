// Story demo slugs: the single source of truth for which /demo/<slug> routes
// exist. Vue-free so the esbuild-bundled paths loader can read it; the guard
// in ./index.ts throws if the two drift.
export const storyDemoSlugs = ['list-responsive'] as const
