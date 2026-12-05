<script setup lang="ts">
import { ref } from 'vue'
import { Tree } from 'frappe-ui'
import type { TreeNode } from '../types'

const nodes: TreeNode[] = [
  {
    name: 'hrms',
    label: 'hrms',
    children: [
      {
        name: 'hrms/payroll',
        label: 'payroll',
        children: [
          {
            name: 'hrms/payroll/salary_slip.py',
            label: 'salary_slip.py',
            text: 'class SalarySlip(TransactionBase):\n    def validate(self):\n        self.calculate_net_pay()',
          },
          {
            name: 'hrms/payroll/payroll_entry.py',
            label: 'payroll_entry.py',
            text: 'class PayrollEntry(Document):\n    def on_submit(self):\n        self.create_salary_slips()',
          },
        ],
      },
      {
        name: 'hrms/hooks.py',
        label: 'hooks.py',
        text: 'app_name = "hrms"\napp_title = "Frappe HR"\nrequired_apps = ["erpnext"]',
      },
      {
        name: 'hrms/README.md',
        label: 'README.md',
        text: '# Frappe HR\n\nOpen source HR and payroll software.',
      },
    ],
  },
]

const expanded = ref(['hrms', 'hrms/payroll'])
const openFile = ref<TreeNode>(nodes[0].children![1])
</script>

<template>
  <div
    class="flex h-56 w-[36rem] overflow-hidden rounded-3 border border-outline-gray-2"
  >
    <div class="w-56 shrink-0 overflow-auto border-e border-outline-gray-2 p-1">
      <Tree
        :nodes="nodes"
        node-key="name"
        v-model:expanded="expanded"
        @activate="openFile = $event"
      >
        <template #item-label="{ node }">
          <span
            class="truncate"
            :class="
              node.name === openFile.name
                ? 'font-medium text-ink-gray-9'
                : 'text-ink-gray-7'
            "
            >{{ node.label }}</span
          >
        </template>
      </Tree>
    </div>
    <!-- Paths and code read left to right in any layout. -->
    <div class="min-w-0 flex-1" dir="ltr">
      <div
        class="border-b border-outline-gray-1 px-3 py-2 text-sm text-ink-gray-5"
      >
        {{ openFile.name }}
      </div>
      <pre class="overflow-auto px-3 py-2 font-mono text-sm text-ink-gray-8">{{
        openFile.text
      }}</pre>
    </div>
  </div>
</template>
