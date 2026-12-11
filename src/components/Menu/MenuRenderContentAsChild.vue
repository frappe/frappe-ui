<script lang="ts">
import {
  cloneVNode,
  defineComponent,
  type PropType,
  type VNodeChild,
} from 'vue'
import { getFirstRenderableElement } from '../../utils/vnode'

// Render the slot's root node directly. Wrapping it in
// `<component :is="{ render }">` made a new component type on every update,
// so Vue remounted the row and it lost focus.
export default defineComponent({
  inheritAttrs: false,
  props: {
    content: { type: null as unknown as PropType<VNodeChild> },
  },
  setup(props, { attrs }) {
    return () => {
      const node = getFirstRenderableElement(props.content)
      return node ? cloneVNode(node, attrs) : null
    }
  },
})
</script>
