<script setup>
import { computed, ref, watch } from 'vue'
import { useRecipeState } from '../../shell/recipeState'
import { toast } from 'frappe-ui'
import { removeNote } from '../lib/dealItems'
import DealNoteDialog from './DealNoteDialog.vue'
import DealNotesCrm from './DealNotesCrm.vue'

// The deal's notes. Add and edit share one
// dialog; delete is undoable. The page's States reshape the deal (Many items,
// Long text); First use empties just this tab, because the page's First use
// removes the deal itself.
const props = defineProps({
  deal: { type: Object, required: true },
  addTick: { type: Number, default: 0 },
})

const state = useRecipeState('Notes list', ['Default', 'First use'])
const notes = computed(() =>
  state.value === 'First use'
    ? props.deal.notes.filter((n) => String(n.id).includes('-new-'))
    : props.deal.notes,
)

const dialogOpen = ref(false)
const editing = ref(null)
function add() {
  editing.value = null
  dialogOpen.value = true
}
// New note in the deal page's tab bar bumps `addTick`.
watch(() => props.addTick, add)
function open(note) {
  editing.value = note
  dialogOpen.value = true
}
function remove(note) {
  const restore = removeNote(props.deal.notes, note)
  toast.success('Note deleted', { action: { label: 'Undo', onClick: restore } })
}
</script>

<template>
  <section class="pt-3">
    <DealNotesCrm :notes="notes" @open="open" @remove="remove" />
    <DealNoteDialog v-model:open="dialogOpen" :deal="deal" :note="editing" />
  </section>
</template>
