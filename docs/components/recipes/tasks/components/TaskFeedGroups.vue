<script setup>
import { toRef } from 'vue'
import { List, ListGroup, ListRow, ListRows } from 'frappe-ui/list'
import { useSelectable } from '../../shell/phoneSelect'
import { fold, isOpen, list, taskGroups } from '../lib/tasks'
import TaskGroupHeader from './TaskGroupHeader.vue'
import TaskRowCells from './TaskRowCells.vue'

// The dense list: one List, a ListGroup per group, and a 40px row of status,
// id, title and labels, then priority, due and assignees in fixed columns, so
// they line up down every group. A group folds the way a rail card does
// (`fold`, `turn`).
const columns = {
  base: ['1rem', 'minmax(0,1fr)'],
  md: ['1rem', '3rem', 'minmax(0,1fr)', '1rem', '7.5rem', '4.5rem'],
}
// A header has a line under it, like the rows.
// A phone shows the checkboxes only while selecting.
const { selectable, selecting } = useSelectable(toRef(list, 'selection'))
const groupClass = 'mt-6 first:mt-0 [&_[data-slot=list-group-header]]:h-10'
</script>

<template>
  <List
    v-model:selection="list.selection"
    :selectable="selectable"
    :data-selecting="selecting || undefined"
    :columns="columns"
    class="phone-select -mx-3 max-sm:-mx-1 list-gap-3 list-row-px-3"
  >
    <ListGroup
      v-for="group in taskGroups"
      :key="group.id"
      :class="!group.flat && groupClass"
    >
      <template v-if="!group.flat" #label>
        <TaskGroupHeader :group="group" />
      </template>
      <!-- The rows stay mounted and fold by animating the grid row. The clip
           box reaches 4px past the rows (-m-1, padded back) so focus rings and
           hover fills aren't cut. -->
      <div
        class="grid"
        :class="isOpen(group) ? fold.open : fold.closed"
        :inert="!isOpen(group)"
      >
        <div class="-m-1 min-h-0 overflow-hidden p-1">
          <ListRows
            :items="group.tasks"
            row-key="id"
            v-slot="{ item: task, value }"
          >
            <ListRow
              :value="value"
              :data-task="task.id"
              class="max-md:py-2.5 md:h-10"
              :class="
                list.keyboard &&
                list.active === value &&
                'bg-surface-gray-3 sm:hover:bg-surface-gray-3'
              "
            >
              <TaskRowCells :task="task" />
            </ListRow>
          </ListRows>
        </div>
      </div>
    </ListGroup>
  </List>
</template>
