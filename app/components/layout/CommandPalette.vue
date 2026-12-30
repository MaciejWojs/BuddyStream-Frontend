<template>
  <button
    type="button"
    class="hint"
    :title="$t('palette.title')"
    :aria-keyshortcuts="formatForAria(HOTKEY, { platform })"
    @click="open"
  >
    <span class="visually-hidden">{{ $t('palette.title') }}</span>
    <kbd>{{ formatForDisplay(HOTKEY, { platform }) }}</kbd>
  </button>

  <dialog ref="dialog" :aria-label="$t('palette.title')" closedby="any" @close="query = ''">
    <form @submit.prevent="active && run(active)">
      <Icon name="lucide:search" size="1.25rem" aria-hidden="true" />
      <input
        ref="input"
        v-model="query"
        role="combobox"
        :aria-label="$t('palette.field')"
        aria-autocomplete="list"
        aria-expanded="true"
        aria-controls="commands"
        :aria-activedescendant="active && `command-${found.indexOf(active)}`"
        :placeholder="$t('search.what')"
        autocomplete="off"
        spellcheck="false"
        enterkeyhint="go"
        autofocus
      />
    </form>

    <div id="commands" role="listbox" :aria-label="$t('palette.results')">
      <div v-for="(items, group) in groups" :key="group" role="group" :aria-label="$t(`palette.groups.${group}`)">
        <p aria-hidden="true">{{ $t(`palette.groups.${group}`) }}</p>
        <div
          v-for="command in items"
          :id="`command-${found.indexOf(command)}`"
          :key="command.label"
          role="option"
          :aria-selected="command === active"
          @pointermove="index = found.indexOf(command)"
          @click="run(command)"
        >
          <Icon :name="command.icon" size="1.25rem" aria-hidden="true" />
          <span>{{ command.label }}</span>
        </div>
      </div>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { detectPlatform, formatForAria, formatForDisplay, useHotkeys } from '@tanstack/vue-hotkeys'

const { t } = useI18n()

type Command = {
  group: 'pages' | 'features' | 'search'
  label: string
  icon: string
  /** Other words that find it. */
  words?: string
  /** With the id of a field after `#`, the field gets the focus. */
  to?: string
  run?: () => unknown
}

const HOTKEY = 'Mod+K'
// The server knows the system only from the request, the browser knows its own.
const platform = detectPlatform(useRequestHeader('user-agent'))

const userStore = useUserStore()
const { user } = storeToRefs(userStore)

const commands = computed<Command[]>(() => [
  { group: 'pages', label: t('common.home'), icon: 'lucide:house', to: '/', words: t('palette.words.home') },
  {
    group: 'pages',
    label: t('common.liveNow'),
    icon: 'lucide:radio',
    to: '/streams',
    words: t('palette.words.streams')
  },
  {
    group: 'pages',
    label: t('common.recordings'),
    icon: 'lucide:film',
    to: '/recordings',
    words: t('palette.words.recordings')
  },
  ...(user.value ? getUserCommands(user.value) : getGuestCommands())
])

const getGuestCommands = (): Command[] => [
  {
    group: 'features',
    label: t('common.signIn'),
    icon: 'lucide:log-in',
    to: '/login',
    words: t('palette.words.signIn')
  },
  {
    group: 'features',
    label: t('common.signUp'),
    icon: 'lucide:user-plus',
    to: '/register',
    words: t('palette.words.signUp')
  }
]

function getUserCommands({ username }: User): Command[] {
  return [
    {
      group: 'pages',
      label: t('common.following'),
      icon: 'lucide:users',
      to: '/following',
      words: t('palette.words.following')
    },
    {
      group: 'pages',
      label: t('common.yourChannel'),
      icon: 'lucide:user',
      to: `/channels/${username}`,
      words: t('palette.words.channel')
    },
    {
      group: 'pages',
      label: t('common.goLive'),
      icon: 'lucide:radio',
      to: '/studio',
      words: t('palette.words.studio')
    },
    {
      group: 'pages',
      label: t('common.statistics'),
      icon: 'lucide:chart-column',
      to: '/studio/statistics',
      words: t('palette.words.statistics')
    },
    {
      group: 'pages',
      label: t('common.alerts'),
      icon: 'lucide:bell-ring',
      to: '/studio/alerts',
      words: t('palette.words.alerts')
    },
    {
      group: 'pages',
      label: t('common.settings'),
      icon: 'lucide:settings',
      to: '/settings',
      words: t('palette.words.settings')
    },
    {
      group: 'features',
      label: t('studio.create'),
      icon: 'lucide:plus',
      to: '/studio#title',
      words: t('palette.words.createStream')
    },
    {
      group: 'features',
      label: t('palette.labels.streamKey'),
      icon: 'lucide:key',
      to: '/studio',
      words: t('palette.words.streamKey')
    },
    {
      group: 'features',
      label: t('palette.labels.username'),
      icon: 'lucide:pencil',
      to: '/settings#username',
      words: t('palette.words.username')
    },
    {
      group: 'features',
      label: t('palette.labels.email'),
      icon: 'lucide:mail',
      to: '/settings#email',
      words: t('palette.words.email')
    },
    {
      group: 'features',
      label: t('palette.labels.picture'),
      icon: 'lucide:image',
      to: '/settings',
      words: t('palette.words.picture')
    },
    {
      group: 'features',
      label: t('live.moderators'),
      icon: 'lucide:shield',
      to: '/settings#moderators',
      words: t('palette.words.moderators')
    },
    {
      group: 'features',
      label: t('common.signOut'),
      icon: 'lucide:log-out',
      run: signOut,
      words: t('palette.words.signOut')
    }
  ]
}

const query = ref('')
const index = ref(0)

const found = computed(() => {
  const text = query.value.trim()
  const words = simplify(text).split(/\s+/)
  const matching = commands.value.filter(command => {
    const searched = simplify(` ${command.label} ${command.words}`)
    return words.every(word => searched.includes(` ${word}`))
  })
  if (!text) return matching
  const to = `/search?q=${encodeURIComponent(text)}`
  return [
    ...matching,
    {
      group: 'search',
      label: t('palette.searchFor', { query: text }),
      icon: 'lucide:search',
      to
    } as Command
  ]
})
const groups = computed(() => Object.groupBy(found.value, ({ group }) => group))
const active = computed(() => found.value[index.value])

watch(query, () => {
  index.value = 0
})

const dialog = useTemplateRef('dialog')
const input = useTemplateRef('input')

function open() {
  index.value = 0
  dialog.value?.showModal()
}

function move(step: number) {
  index.value = (index.value + step + found.value.length) % found.value.length
  document.getElementById(`command-${index.value}`)?.scrollIntoView({ block: 'nearest' })
}

useHotkeys([
  { hotkey: HOTKEY, callback: () => (dialog.value?.open ? dialog.value.close() : open()) },
  { hotkey: 'ArrowDown', callback: () => move(1), options: { target: input } },
  { hotkey: 'ArrowUp', callback: () => move(-1), options: { target: input } }
])

const router = useRouter()
const nuxtApp = useNuxtApp()

async function run({ run, to }: Command) {
  dialog.value?.close()
  if (!to) return run?.()

  const { hash, path } = router.resolve(to)
  const samePage = path === router.currentRoute.value.path
  const focus = () => document.querySelector<HTMLElement>(hash)?.focus()
  if (hash && !samePage) nuxtApp.hooks.hookOnce('page:finish', focus)
  await navigateTo(to)
  if (hash && samePage) focus()
}

async function signOut() {
  await userStore.logout()
  await navigateTo('/login')
}

/** Without Polish letters, so that `zaloz` finds `Załóż`. */
function simplify(text: string) {
  return text.toLowerCase().replaceAll('ł', 'l').normalize('NFD').replace(/\p{M}/gu, '')
}
</script>

<style scoped>
.hint {
  position: absolute;
  top: 0;
  right: 0;
  height: 2.75rem;
  padding: 0 0.75rem;
  border: 0;
  border-radius: var(--radius);
  background: none;
  cursor: pointer;
}

kbd {
  padding: 0.125rem 0.5rem;
  border: 1px solid var(--color-line);
  border-radius: 0.375rem;
  background: var(--color-raised);
  color: var(--color-text-muted);
  font: 600 0.8125rem/1.4 var(--font-body);
  white-space: nowrap;
}

.hint:hover kbd {
  color: var(--color-text);
}

dialog {
  width: min(36rem, calc(100vw - 2rem));
  margin-top: 12vh;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--color-line);
  border-radius: 1rem;
  background: var(--color-surface);
  color: var(--color-text);
}

dialog::backdrop {
  background: rgb(0 0 0 / 60%);
}

form {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0 1.25rem;
  border-bottom: 1px solid var(--color-line);
  color: var(--color-text-muted);
}

input {
  flex: 1;
  min-width: 0;
  height: 3.5rem;
  border: 0;
  outline: none;
  background: none;
  color: var(--color-text);
  font: inherit;
}

input::placeholder {
  color: var(--color-text-muted);
  opacity: 1;
}

[role='listbox'] {
  max-height: 24rem;
  overflow-y: auto;
  padding: 0.5rem;
}

p {
  padding: 0.5rem 0.75rem 0.25rem;
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  font-weight: 600;
}

[role='option'] {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.75rem;
  padding: 0.5rem 0.75rem;
  border-radius: var(--radius);
  overflow-wrap: anywhere;
  cursor: pointer;
}

[role='option'] > :deep(svg) {
  flex: none;
  color: var(--color-text-muted);
}

[aria-selected='true'] {
  background: var(--color-raised);
}

@media (width < 48rem) {
  .hint {
    display: none;
  }
}
</style>
