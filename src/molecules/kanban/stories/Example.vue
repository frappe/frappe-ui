<script setup lang="ts">
import { ref } from 'vue'
import { Avatar, Button, Icon, Tooltip } from 'frappe-ui'
import { Kanban, KanbanCard, KanbanCards, KanbanColumn } from 'frappe-ui/kanban'
import type {
  KanbanColumnProps,
  KanbanColumnValue,
  KanbanItem,
} from 'frappe-ui/kanban'

const logos = import.meta.glob<string>('./assets/logo-*.png', {
  import: 'default',
  eager: true,
})
const logo = (org: string) => logos[`./assets/logo-${org.toLowerCase()}.png`]

const columns: KanbanColumnProps[] = [
  { value: 'Qualification', label: 'Qualification', color: 'gray' },
  { value: 'Demo', label: 'Demo', color: 'blue' },
  { value: 'Proposal', label: 'Proposal', color: 'amber' },
  { value: 'Negotiation', label: 'Negotiation', color: 'red' },
  { value: 'Ready to close', label: 'Ready to close', color: 'violet' },
]

// prettier-ignore
const deals = ref<KanbanItem[]>([
  { name: 'D-01', org: 'Gumroad', date: '16 May, 2025', email: 'sandeep@gumroad.com', owner: 'Sandeep', phone: '+91 9526883323', stage: 'Qualification' },
  { name: 'D-02', org: 'Github', date: '16 May, 2025', email: 'Johnmonroe@github.com', owner: 'John Monroe', phone: '+91 7845728889', stage: 'Qualification' },
  { name: 'D-03', org: 'Evergreen', date: '16 May, 2025', email: 'dave@evergreen.com', owner: 'John Monroe', phone: '+91 7845728889', stage: 'Qualification' },
  { name: 'D-04', org: 'Figma', date: '17 May, 2025', email: 'designer@figma.com', owner: 'Designer Name', phone: '+91 9123456789', stage: 'Demo' },
  { name: 'D-05', org: 'Spotify', date: '18 May, 2025', email: 'team@spotify.com', owner: 'Team Leader', phone: '+91 9876543210', stage: 'Demo' },
  { name: 'D-06', org: 'Google', date: '19 May, 2025', email: 'admin@google.com', owner: 'Admin User', phone: '+91 9988776655', stage: 'Demo' },
  { name: 'D-07', org: 'Adobe', date: '20 May, 2025', email: 'support@adobe.com', owner: 'Software Engineer', phone: '+91 9456123456', stage: 'Demo' },
  { name: 'D-08', org: 'Github', date: '21 May, 2025', email: 'contact@github.com', owner: 'Marketing Specialist', phone: '+91 9988112233', stage: 'Demo' },
  { name: 'D-09', org: 'Miro', date: '17 May, 2025', email: 'designer@miro.com', owner: 'Admin', phone: '+91 9123456789', stage: 'Proposal' },
  { name: 'D-10', org: 'Zapier', date: '18 May, 2025', email: 'team@zapier.com', owner: 'Team Leader', phone: '+91 9876543210', stage: 'Proposal' },
  { name: 'D-11', org: 'Telegram', date: '17 May, 2025', email: 'designer@telegram.com', owner: 'John', phone: '+91 9123456789', stage: 'Negotiation' },
  { name: 'D-12', org: 'Squarespace', date: '18 May, 2025', email: 'team@squarespace.com', owner: 'Team Leader', phone: '+91 9876543210', stage: 'Negotiation' },
  { name: 'D-13', org: 'Chatgpt', date: '19 May, 2025', email: 'design@chatgpt.com', owner: 'Alice', phone: '+91 9988776655', stage: 'Negotiation' },
  { name: 'D-14', org: 'Outlook', date: '20 May, 2025', email: 'creative@outlook.com', owner: 'Mark', phone: '+91 8899776655', stage: 'Negotiation' },
  { name: 'D-15', org: 'Hourglass', date: '21 May, 2025', email: 'support@hourglass.com', owner: 'Katherine', phone: '+91 7766554433', stage: 'Negotiation' },
  { name: 'D-16', org: 'InVision', date: '22 May, 2025', email: 'info@invisionapp.com', owner: 'Daniel', phone: '+91 6655443322', stage: 'Negotiation' },
  { name: 'D-17', org: 'Stripe', date: '17 May, 2025', email: 'john@stripe.com', owner: 'John', phone: '+91 9123456789', stage: 'Ready to close' },
  { name: 'D-18', org: 'Facebook', date: '18 May, 2025', email: 'team@facebook.com', owner: 'Team Leader', phone: '+91 9876543210', stage: 'Ready to close' },
  { name: 'D-19', org: 'Zoom', date: '22 May, 2025', email: 'daniel@zoom.us', owner: 'Daniel', phone: '+91 6655443322', stage: 'Ready to close' },
])

let next = 20
function addDeal(stage: KanbanColumnValue) {
  deals.value = [
    ...deals.value,
    {
      name: `D-${next++}`,
      org: 'Stripe',
      date: '23 May, 2025',
      email: 'new@stripe.com',
      owner: 'Asha Rao',
      phone: '+91 9000000000',
      stage,
    },
  ]
}
</script>

<template>
  <div class="h-[560px] w-full">
    <Kanban v-model:items="deals" group-by="stage" item-key="name">
      <KanbanColumn
        v-for="column in columns"
        :key="column.value"
        v-bind="column"
        style="min-width: 300px"
      >
        <template #header-actions>
          <Tooltip text="More">
            <Button
              variant="ghost"
              size="xs"
              icon="lucide-ellipsis"
              label="More"
            />
          </Tooltip>
          <Tooltip text="Add deal">
            <Button
              variant="ghost"
              size="xs"
              icon="lucide-plus"
              label="Add deal"
              @click="addDeal(column.value)"
            />
          </Tooltip>
        </template>
        <KanbanCards v-slot="{ item }">
          <KanbanCard :item="item">
            <!-- Cancels the card's padding, so the head's rule spans it. -->
            <div class="-m-3 pb-3">
              <div
                class="flex h-11 items-center gap-2 border-b px-3.5 dark:border-outline-gray-2"
              >
                <img
                  :src="logo(item.org)"
                  alt=""
                  class="size-5 shrink-0 rounded-[5px] object-cover"
                />
                <span
                  class="min-w-0 flex-1 truncate text-base-medium text-ink-gray-7"
                >
                  {{ item.org }}
                </span>
              </div>
              <div
                class="mt-2.5 flex flex-col gap-3.5 px-4 text-base text-ink-gray-6"
              >
                <div class="flex h-4 items-center gap-2">
                  <Icon
                    icon="lucide-calendar"
                    class="size-4 shrink-0 text-ink-gray-5"
                  />
                  <span class="min-w-0 truncate">{{ item.date }}</span>
                </div>
                <div class="flex h-4 items-center gap-2">
                  <Icon
                    icon="lucide-mail"
                    class="size-4 shrink-0 text-ink-gray-5"
                  />
                  <span class="min-w-0 truncate">{{ item.email }}</span>
                </div>
                <div class="flex h-4 items-center gap-2">
                  <Icon
                    icon="lucide-user"
                    class="size-4 shrink-0 text-ink-gray-5"
                  />
                  <Avatar :label="item.owner" size="xs" class="shrink-0" />
                  <span class="min-w-0 truncate">{{ item.owner }}</span>
                </div>
                <div class="flex h-4 items-center gap-2">
                  <Icon
                    icon="lucide-phone"
                    class="size-4 shrink-0 text-ink-gray-5"
                  />
                  <span class="min-w-0 truncate">{{ item.phone }}</span>
                </div>
              </div>
            </div>
          </KanbanCard>
        </KanbanCards>
      </KanbanColumn>
    </Kanban>
  </div>
</template>
