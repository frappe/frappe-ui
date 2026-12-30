<script setup>
import { computed, ref, watch } from 'vue'
import { useRecipeState } from '../../shell/recipeState'
import DealTaskDialog from './DealTaskDialog.vue'
import DealTasksRecipe from './DealTasksRecipe.vue'

// The deal's tasks and their dialog. Marking a
// task done, changing its priority or adding one all write to the deal, so the
// tab count and the timeline follow. The page's own States reshape the deal
// (Many items, Long text); First use empties just this tab, because the page's
// First use removes the deal itself.
const props = defineProps({
  deal: { type: Object, required: true },
  addTick: { type: Number, default: 0 },
})

const state = useRecipeState('Tasks list', ['Default', 'First use'])
const tasks = computed(() =>
  state.value === 'First use'
    ? props.deal.tasks.filter((t) => String(t.id).includes('-new-'))
    : props.deal.tasks,
)

const dialogOpen = ref(false)
const editing = ref(null)
function add() {
  editing.value = null
  dialogOpen.value = true
}
// New task in the deal page's tab bar bumps `addTick`.
watch(() => props.addTick, add)
function edit(task) {
  editing.value = task
  dialogOpen.value = true
}
</script>

<template>
  <section class="pt-3">
    <DealTasksRecipe :tasks="tasks" @edit="edit" />
    <DealTaskDialog v-model:open="dialogOpen" :deal="deal" :task="editing" />
  </section>
</template>
