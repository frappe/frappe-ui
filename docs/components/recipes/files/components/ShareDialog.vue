<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import {
  Alert,
  Avatar,
  Badge,
  BottomSheet,
  Button,
  Checkbox,
  Combobox,
  DatePicker,
  Dialog,
  Dropdown,
  Switch,
  Tooltip,
  toast,
} from 'frappe-ui'
import { List, ListRow } from 'frappe-ui/list'
import ShareLinkDialog from './ShareLinkDialog.vue'
import { grants } from '../state'
import { GROUPS, ME, PEOPLE, personOf, type Grant } from '../data'
import { ROLE_LABELS, nodeIcon, nodeTint, type DriveNode } from '../lib/files'
import { general, publicOn } from '../lib/shares'
import dayjs from 'dayjs'

const props = defineProps<{ node: DriveNode | null }>()
const open = defineModel<boolean>('open', { required: true })

const isDesktop = useMediaQuery('(min-width: 640px)')
const isFolder = computed(() => props.node?.kind === 'folder')

// ---- staged people (the pending share)
interface Staged {
  key: string
  label: string
  sub: string
  kind: 'user' | 'group' | 'email'
}
const staged = ref<Staged[]>([])
const stagedRole = ref(10)
const notify = ref(true)
const query = ref('')
const notice = ref<{ grant: Grant; name: string } | null>(null)
const linkOpen = ref(false)
const expiryFor = ref<Grant | null>(null)
const expiryDate = ref('')

watch(open, (isOpen) => {
  if (!isOpen) return
  staged.value = []
  stagedRole.value = 10
  notify.value = true
  query.value = ''
  notice.value = null
})

const list = computed(() =>
  props.node ? (grants.value[props.node.id] ?? []) : [],
)
const taken = computed(
  () =>
    new Set([
      ...list.value.map((g) => g.principal),
      ...staged.value.map((s) => s.key),
      `user:${props.node?.owner}`,
    ]),
)

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
const options = computed(() => {
  const q = query.value.trim().toLowerCase()
  const people = PEOPLE.filter(
    (p) => p.id !== ME.id && !taken.value.has(`user:${p.id}`),
  )
    .filter(
      (p) => !q || p.full_name.toLowerCase().includes(q) || p.email.includes(q),
    )
    .map((p) => ({
      label: p.full_name,
      value: `user:${p.id}`,
      description: p.email,
      icon: 'lucide-user',
    }))
  const groups = GROUPS.filter((g) => !taken.value.has(`group:${g.id}`))
    .filter((g) => !q || g.name.toLowerCase().includes(q))
    .map((g) => ({
      label: g.name,
      value: `group:${g.id}`,
      description: `${g.members} people`,
      icon: 'lucide-users',
    }))
  const out = [...people, ...groups]
  if (
    isEmail(q) &&
    !PEOPLE.some((p) => p.email === q) &&
    !taken.value.has(`email:${q}`)
  )
    out.push({
      label: q,
      value: `email:${q}`,
      description: 'Invite by email',
      icon: 'lucide-mail',
    })
  return out
})

function add(value: string | number | null) {
  if (!value) return
  const key = String(value)
  const [kind, id] = [
    key.split(':')[0] as Staged['kind'],
    key.slice(key.indexOf(':') + 1),
  ]
  if (kind === 'user')
    staged.value.push({
      key,
      label: personOf(id).full_name,
      sub: personOf(id).email,
      kind,
    })
  else if (kind === 'group')
    staged.value.push({
      key,
      label: GROUPS.find((g) => g.id === id)?.name ?? id,
      sub: 'Group',
      kind,
    })
  else staged.value.push({ key, label: id, sub: 'Invite', kind })
  query.value = ''
}
function unstage(key: string) {
  staged.value = staged.value.filter((s) => s.key !== key)
}
function share() {
  if (!props.node || !staged.value.length) return
  const target =
    grants.value[props.node.id] ?? (grants.value[props.node.id] = [])
  for (const s of staged.value)
    target.push({ principal: s.key, role: stagedRole.value })
  toast.success(
    staged.value.length === 1
      ? `Shared with ${staged.value[0].label}`
      : `Shared with ${staged.value.length} people`,
  )
  staged.value = []
}

// ---- roles
const rolesFor = (max: number) =>
  [10, 20, ...(isFolder.value ? [30] : []), 40, 50].filter((r) => r <= max)
const roleName = (n: number) => ROLE_LABELS[n] ?? 'View'

interface Row {
  key: string
  grant?: Grant
  name: string
  description: string
  avatar?: string
  icon?: string
  role: number | null
  max: number
  kind: 'owner' | 'user' | 'group' | 'email' | 'link' | 'general' | 'public'
}
const rows = computed<Row[]>(() => {
  const n = props.node
  if (!n) return []
  const owner = personOf(n.owner)
  const out: Row[] = [
    {
      key: 'owner',
      name: owner.full_name,
      description: owner.email,
      avatar: owner.full_name,
      role: null,
      max: 0,
      kind: 'owner',
    },
  ]
  for (const g of list.value) {
    const [kind, id] = [
      g.principal.split(':')[0],
      g.principal.slice(g.principal.indexOf(':') + 1),
    ]
    const until = g.expires ? dayjs(g.expires).format('MMM D, YYYY') : ''
    if (kind === 'user')
      out.push({
        key: g.principal,
        grant: g,
        name: personOf(id).full_name,
        description: until
          ? `${personOf(id).email} · Until ${until}`
          : personOf(id).email,
        avatar: personOf(id).full_name,
        role: g.role,
        max: 50,
        kind: 'user',
      })
    else if (kind === 'group')
      out.push({
        key: g.principal,
        grant: g,
        name: GROUPS.find((x) => x.id === id)?.name ?? id,
        description: until ? `Group · Until ${until}` : 'Group',
        icon: 'lucide-users',
        role: g.role,
        max: 50,
        kind: 'group',
      })
    else if (kind === 'email')
      out.push({
        key: g.principal,
        grant: g,
        name: id,
        description: until ? `Invited · Until ${until}` : 'Invited',
        icon: 'lucide-mail',
        role: g.role,
        max: 50,
        kind: 'email',
      })
    else {
      const bits = [g.expires ? `Until ${until}` : 'No expiry']
      if (g.password) bits.push('Password set')
      if (g.sentTo) bits.push(`Sent to ${g.sentTo}`)
      out.push({
        key: g.principal,
        grant: g,
        name: 'Anyone with this link',
        description: bits.join(' · '),
        icon: 'lucide-link',
        role: g.role,
        max: 40,
        kind: 'link',
      })
    }
  }
  out.push({
    key: 'general',
    name: 'Example Co',
    description: general[n.id] ? 'Everyone in the organization' : 'Not shared',
    icon: 'lucide-building-2',
    role: general[n.id] ?? 0,
    max: 40,
    kind: 'general',
  })
  out.push({
    key: 'public',
    name: 'Public on the web',
    description: publicOn[n.id]
      ? 'Anyone on the internet can view'
      : 'Not public',
    icon: 'lucide-globe',
    role: null,
    max: 10,
    kind: 'public',
  })
  return out
})

function setRole(row: Row, role: number) {
  if (row.kind === 'general') general[props.node!.id] = role
  else if (row.grant) row.grant.role = role
}
function menuFor(row: Row) {
  const roles = [
    ...(row.kind === 'general' ? [{ label: 'Not shared', value: 0 }] : []),
    ...rolesFor(row.max).map((v) => ({ label: roleName(v), value: v })),
  ]
  const groups: any[] = [
    {
      group: `Access ${row.key}`,
      hideLabel: true,
      options: roles.map((r) => ({
        label: r.label,
        selected: (row.role ?? 0) === r.value,
        onClick: () => setRole(row, r.value),
      })),
    },
  ]
  if (row.grant)
    groups.push({
      group: `Manage ${row.key}`,
      hideLabel: true,
      options: [
        row.kind === 'link' && {
          label: 'Copy link',
          icon: 'lucide-link',
          onClick: copyLink,
        },
        {
          label: row.grant.expires ? 'Change expiry' : 'Set expiry',
          icon: 'lucide-calendar',
          onClick: () => {
            expiryFor.value = row.grant!
            expiryDate.value = row.grant!.expires ?? ''
          },
        },
        {
          label: 'Remove',
          icon: 'lucide-x',
          theme: 'red',
          onClick: () => remove(row),
        },
      ].filter(Boolean),
    })
  return groups
}
function remove(row: Row) {
  const arr = grants.value[props.node!.id]
  const i = arr.indexOf(row.grant!)
  if (i < 0) return
  arr.splice(i, 1)
  notice.value = { grant: row.grant!, name: row.name }
}
function undoRemove() {
  if (!notice.value || !props.node) return
  grants.value[props.node.id].push(notice.value.grant)
  notice.value = null
}
function clearExpiry() {
  expiryDate.value = ''
  saveExpiry()
}
function saveExpiry() {
  if (expiryFor.value) expiryFor.value.expires = expiryDate.value || undefined
  expiryFor.value = null
}
const expiryOpen = computed({
  get: () => !!expiryFor.value,
  set: (v) => {
    if (!v) expiryFor.value = null
  },
})

async function copyLink() {
  try {
    await navigator.clipboard?.writeText(location.href)
  } catch {}
  toast.success('Link copied')
}
const caption = computed(() => {
  const n =
    1 + list.value.filter((g) => !g.principal.startsWith('link:')).length
  return n === 1 ? 'Only you have access' : `${n} people have access`
})
</script>

<template>
  <component
    :is="isDesktop ? Dialog : BottomSheet"
    v-model:open="open"
    title="Share"
    :size="isDesktop ? 'xl' : undefined"
  >
    <div v-if="node" class="flex min-w-0 flex-col gap-5">
      <div class="flex items-center gap-2.5">
        <span
          class="size-4 shrink-0"
          :class="[nodeIcon(node), nodeTint(node)]"
          aria-hidden="true"
        />
        <Tooltip :text="node.title"
          ><p class="min-w-0 truncate text-base-medium text-ink-gray-8">
            {{ node.title }}
          </p></Tooltip
        >
      </div>

      <section aria-label="Add people" class="space-y-3">
        <Combobox
          :model-value="null"
          v-model:query="query"
          :options="options"
          :filterable="false"
          placeholder="Add people, groups or emails"
          empty-text="No people or groups found"
          @update:model-value="add"
        />
        <template v-if="staged.length">
          <ul class="flex flex-wrap gap-1.5" aria-label="People to add">
            <li v-for="s in staged" :key="s.key">
              <Badge
                size="lg"
                variant="subtle"
                theme="gray"
                :label="s.label"
                class="max-w-full"
              >
                <template #prefix
                  ><span
                    class="size-4 shrink-0 text-ink-gray-5"
                    :class="
                      s.kind === 'user'
                        ? 'lucide-user'
                        : s.kind === 'group'
                          ? 'lucide-users'
                          : 'lucide-mail'
                    "
                    aria-hidden="true"
                /></template>
                <template #suffix
                  ><Button
                    size="xs"
                    variant="ghost"
                    icon="lucide-x"
                    :aria-label="`Remove ${s.label}`"
                    @click="unstage(s.key)"
                /></template>
              </Badge>
            </li>
          </ul>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Checkbox
              v-if="staged.some((s) => s.kind === 'user')"
              v-model="notify"
              label="Notify by email"
            />
            <span class="flex-1" />
            <Dropdown
              :options="[
                {
                  group: 'New access',
                  hideLabel: true,
                  options: rolesFor(50).map((v) => ({
                    label: roleName(v),
                    selected: stagedRole === v,
                    onClick: () => (stagedRole = v),
                  })),
                },
              ]"
              align="end"
              :button="{
                variant: 'ghost',
                label: roleName(stagedRole),
                iconRight: 'lucide-chevron-down',
              }"
            />
            <Button label="Cancel" @click="staged = []" />
            <Button variant="solid" theme="gray" label="Share" @click="share" />
          </div>
        </template>
      </section>

      <section aria-labelledby="who-has-access" class="min-w-0">
        <div class="mb-1 flex items-center justify-between">
          <h3 id="who-has-access" class="text-base-medium text-ink-gray-8">
            Who has access
          </h3>
          <Button
            variant="ghost"
            icon-left="lucide-link"
            label="Create link"
            @click="linkOpen = true"
          />
        </div>
        <Alert
          v-if="notice"
          class="mb-1"
          theme="gray"
          :icon="false"
          :title="`Removed ${notice.name}.`"
          :primary-action="{ label: 'Undo', onClick: undoRemove }"
        />
        <List
          :columns="['minmax(0,1fr)']"
          divider="none"
          class="flex flex-col gap-0.5 list-row-px-0"
        >
          <ListRow v-for="row in rows" :key="row.key" class="h-[60px]">
            <div class="flex w-full min-w-0 items-center gap-3 px-1">
              <Avatar v-if="row.avatar" :label="row.avatar" size="xl" />
              <Avatar v-else size="xl"
                ><span
                  class="text-ink-gray-6"
                  :class="row.icon"
                  aria-hidden="true"
              /></Avatar>
              <div class="min-w-0 flex-1">
                <p class="truncate text-base text-ink-gray-8">
                  {{ row.name
                  }}<span
                    v-if="row.key === 'owner' && node.owner === ME.id"
                    class="text-ink-gray-5"
                  >
                    (you)</span
                  >
                </p>
                <p class="truncate text-p-sm text-ink-gray-5">
                  {{ row.description }}
                </p>
              </div>
              <span
                v-if="row.kind === 'owner'"
                class="shrink-0 pe-2 text-base text-ink-gray-5"
                >Owner</span
              >
              <Switch
                v-else-if="row.kind === 'public'"
                :model-value="!!publicOn[node.id]"
                :aria-label="'Public on the web'"
                @update:model-value="publicOn[node.id] = $event"
              />
              <Button
                v-if="row.kind === 'link'"
                variant="ghost"
                icon="lucide-copy"
                tooltip="Copy link"
                aria-label="Copy link"
                @click="copyLink"
              />
              <Dropdown
                v-if="row.kind !== 'owner' && row.kind !== 'public'"
                :options="menuFor(row)"
                align="end"
                :button="{
                  variant: 'ghost',
                  label: row.role ? roleName(row.role) : 'Not shared',
                  iconRight: 'lucide-chevron-down',
                }"
              />
            </div>
          </ListRow>
        </List>
      </section>

      <div v-if="!isDesktop" class="flex items-center gap-2">
        <Button icon-left="lucide-link" label="Copy link" @click="copyLink" />
        <span class="flex-1" />
        <Button variant="ghost" label="Done" @click="open = false" />
      </div>
    </div>
    <template v-if="isDesktop" #actions>
      <div class="flex items-center gap-3">
        <p class="min-w-0 flex-1 truncate text-p-sm text-ink-gray-5">
          {{ caption }}
        </p>
        <Button icon-left="lucide-link" label="Copy link" @click="copyLink" />
        <Button variant="ghost" label="Done" @click="open = false" />
      </div>
    </template>
  </component>
  <ShareLinkDialog v-model:open="linkOpen" :node="node" />
  <Dialog
    v-model:open="expiryOpen"
    :title="expiryFor?.expires ? 'Change expiry' : 'Set expiry'"
    size="sm"
  >
    <DatePicker v-model="expiryDate" placeholder="No expiry date" />
    <template #actions>
      <div class="flex items-center gap-2">
        <Button
          v-if="expiryFor?.expires"
          variant="ghost"
          label="Remove expiry"
          @click="clearExpiry"
        />
        <span class="flex-1" />
        <Button label="Cancel" @click="expiryFor = null" />
        <Button variant="solid" theme="gray" label="Save" @click="saveExpiry" />
      </div>
    </template>
  </Dialog>
</template>
