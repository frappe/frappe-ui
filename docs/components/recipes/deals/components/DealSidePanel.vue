<script setup>
import { computed, ref } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { Avatar, Badge, Button, ScrollArea, toast, Tooltip } from 'frappe-ui'
import PhoneDropdown from '../../shell/PhoneDropdown.vue'
import { List, ListCell, ListRow } from 'frappe-ui/list'
import {
  addContact,
  addTask,
  contactPool,
  logo,
  money,
  removeContact,
  setPrimary,
  ui,
} from '../lib/deals'
import DealEditDialog from './DealEditDialog.vue'
import DealField from './DealField.vue'
import DealPanelSection from './DealPanelSection.vue'

// The deal page's side panel: flat, full height, no cards. The organization and
// CRM's quick actions sit at the top; the sections below are separated by
// dividers and fold. It scrolls on its own.
const props = defineProps({ deal: { type: Object, required: true } })
const narrow = useMediaQuery('(max-width: 639px)')
const size = computed(() => (narrow.value ? 'lg' : 'sm'))
const primary = computed(() => props.deal.contacts.find((c) => c.primary))
const contactName = computed(() => primary.value?.name ?? 'the contact')

function followUp() {
  addTask(props.deal, `Follow up with ${contactName.value}`)
  toast.success('Follow-up task created')
}
function scheduleEvent() {
  addTask(props.deal, `Meeting with ${contactName.value}`)
  toast.success('Meeting task created')
}

const addOptions = computed(() =>
  contactPool
    .filter((p) => !props.deal.contacts.some((c) => c.email === p.email))
    .map((p) => ({
      label: p.name,
      onClick: () => addContact(props.deal, p),
    })),
)
// CRM's contact menu, in CRM's order. Open would go to the contact's page,
// which this recipe doesn't have.
const menuOf = (c) => [
  {
    label: 'Open',
    icon: 'lucide-external-link',
    onClick: () => toast(`Opens ${c.name}'s contact page`),
  },
  ...(c.primary
    ? []
    : [
        {
          label: 'Set as primary',
          icon: 'lucide-star',
          onClick: () => setPrimary(props.deal, c.id),
        },
      ]),
  { label: 'Email', icon: 'lucide-mail', onClick: () => ui.focus++ },
  {
    label: 'Remove from deal',
    icon: 'lucide-trash-2',
    theme: 'red',
    onClick: () => removeContact(props.deal, c.id),
  },
]

const editing = ref('deal')
const editOpen = ref(false)
const edit = (kind) => {
  editing.value = kind
  editOpen.value = true
}
const dealFields = ['amount', 'probability', 'close', 'nextStep', 'owner']
const orgFields = [
  'org',
  'website',
  'territory',
  'industry',
  'employees',
  'revenue',
]
</script>

<template>
  <ScrollArea class="h-full">
    <div class="px-5 py-3">
      <div class="flex items-center gap-3">
        <Avatar
          :label="deal.org"
          :image="logo(deal.org)"
          size="3xl"
          shape="square"
          class="shrink-0"
        />
        <div class="min-w-0">
          <Tooltip :text="deal.org">
            <div
              class="line-clamp-2 break-words text-base-medium text-ink-gray-8"
            >
              {{ deal.org }}
            </div>
          </Tooltip>
          <div class="truncate text-p-sm text-ink-gray-5">
            {{ deal.website }}
          </div>
          <div class="truncate text-p-sm text-ink-gray-5">
            {{ money(deal.amount) }} · {{ deal.tag }}
          </div>
        </div>
      </div>
      <!-- CRM's quick actions: the first two keep their labels, the rest drop to icons. -->
      <div class="mt-3 flex items-center gap-1">
        <Button
          variant="subtle"
          :size="size"
          icon-left="lucide-phone"
          label="Call"
          :href="
            primary ? `tel:${primary.phone.replace(/\s/g, '')}` : undefined
          "
          :disabled="!primary"
        />
        <Button
          variant="subtle"
          :size="size"
          icon-left="lucide-globe"
          label="Website"
          :href="`https://${deal.website}`"
          target="_blank"
        />
        <Tooltip text="Follow up">
          <Button
            variant="subtle"
            :size="size"
            icon="lucide-calendar-clock"
            aria-label="Follow up"
            @click="followUp"
          />
        </Tooltip>
        <Tooltip text="Schedule event">
          <Button
            variant="subtle"
            :size="size"
            icon="lucide-calendar-plus"
            aria-label="Schedule event"
            @click="scheduleEvent"
          />
        </Tooltip>
      </div>
    </div>

    <DealPanelSection title="Contacts" :count="deal.contacts.length">
      <template #actions>
        <PhoneDropdown
          v-if="addOptions.length"
          :options="addOptions"
          align="end"
        >
          <Tooltip text="Add contact">
            <Button
              variant="ghost"
              :size="size"
              icon="lucide-plus"
              aria-label="Add contact"
            />
          </Tooltip>
        </PhoneDropdown>
      </template>
      <p v-if="!deal.contacts.length" class="text-p-sm text-ink-gray-5">
        No contacts on this deal.
      </p>
      <List
        v-else
        divider="none"
        :columns="['1.75rem', 'minmax(0,1fr)', '2.5rem']"
      >
        <ListRow
          v-for="c in deal.contacts"
          :key="c.id"
          class="h-13 max-sm:h-14"
        >
          <ListCell>
            <Avatar :label="c.name" size="lg" />
          </ListCell>
          <ListCell>
            <div class="min-w-0 flex-1">
              <div class="flex min-w-0 items-center gap-2">
                <span class="truncate text-base-medium text-ink-gray-9">{{
                  c.name
                }}</span>
                <Badge
                  v-if="c.primary"
                  class="shrink-0"
                  variant="subtle"
                  theme="green"
                  label="Primary"
                />
              </div>
              <div class="mt-0.5 truncate text-sm text-ink-gray-5">
                {{ c.designation || c.email }}
              </div>
            </div>
          </ListCell>
          <ListCell class="justify-end">
            <PhoneDropdown :options="menuOf(c)" align="end">
              <Button
                variant="ghost"
                :size="narrow ? 'lg' : 'sm'"
                icon="lucide-ellipsis"
                :aria-label="`More actions for ${c.name}`"
              />
            </PhoneDropdown>
          </ListCell>
        </ListRow>
      </List>
    </DealPanelSection>

    <DealPanelSection title="Deal">
      <template #actions>
        <Tooltip text="Edit deal">
          <Button
            variant="ghost"
            :size="size"
            icon="lucide-pencil"
            aria-label="Edit deal"
            @click="edit('deal')"
          />
        </Tooltip>
      </template>
      <dl
        class="-mx-2 grid grid-cols-[6.5rem_minmax(0,1fr)] items-start gap-y-1 max-sm:gap-y-0"
      >
        <template v-for="f in dealFields" :key="f">
          <dt
            class="flex h-7 items-center pl-2 text-base text-ink-gray-5 max-sm:h-10"
          >
            {{
              {
                amount: 'Amount',
                probability: 'Probability',
                close: 'Close date',
                nextStep: 'Next step',
                owner: 'Owner',
              }[f]
            }}
          </dt>
          <dd class="min-w-0">
            <DealField :deal="deal" :field="f" />
          </dd>
        </template>
      </dl>
    </DealPanelSection>

    <DealPanelSection title="Organization details">
      <template #actions>
        <Tooltip text="Edit organization">
          <Button
            variant="ghost"
            :size="size"
            icon="lucide-pencil"
            aria-label="Edit organization"
            @click="edit('organization')"
          />
        </Tooltip>
      </template>
      <dl
        class="-mx-2 grid grid-cols-[6.5rem_minmax(0,1fr)] items-start gap-y-1 max-sm:gap-y-0"
      >
        <template v-for="f in orgFields" :key="f">
          <dt
            class="flex h-7 items-center pl-2 text-base text-ink-gray-5 max-sm:h-10"
          >
            {{
              {
                org: 'Organization',
                website: 'Website',
                territory: 'Territory',
                industry: 'Industry',
                employees: 'Employees',
                revenue: 'Revenue',
              }[f]
            }}
          </dt>
          <dd class="min-w-0">
            <DealField :deal="deal" :field="f" />
          </dd>
        </template>
      </dl>
    </DealPanelSection>
  </ScrollArea>
  <DealEditDialog v-model:open="editOpen" :deal="deal" :kind="editing" />
</template>
