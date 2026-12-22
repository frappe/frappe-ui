// One chrome-less route per story that a docs page shows inside a phone-width
// iframe (<PhoneFrame>), so the story's breakpoints really fire. Layout.vue
// resolves the story from the `slug` param.
//
// Imports the vue-free slug list: this loader is bundled by esbuild, which
// can't load the `.vue` files ./index.ts pulls in.
import { storyDemoSlugs } from '../../components/story-demos/slugs'

export default {
  paths() {
    return storyDemoSlugs.map((slug) => ({ params: { slug } }))
  },
}
