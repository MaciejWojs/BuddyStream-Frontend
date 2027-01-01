<template>
  <button
    type="button"
    class="hint"
    :title="$t('palette.title')"
    :aria-keyshortcuts="formatForAria(HOTKEY, { platform })"
    @click="open"
  >
    <span class="visually-hidden">{{ $t('palette.title') }}</span>
    <Icon name="lucide:search" size="1.25rem" aria-hidden="true" />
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
          :key="command.title"
          role="option"
          :aria-selected="command === active"
          @pointermove="index = found.indexOf(command)"
          @click="run(command)"
        >
          <Icon :name="command.icon" size="1.25rem" aria-hidden="true" />
          <span>
            {{ command.title }}
            <small v-if="command.english !== command.title" lang="en">{{ command.english }}</small>
          </span>
        </div>
      </div>
    </div>
  </dialog>
</template>

<script setup lang="ts">
import { detectPlatform, formatForAria, formatForDisplay, useHotkeys } from '@tanstack/vue-hotkeys'

const { t } = useI18n()

type Command = {
  group: 'pages' | 'features'
  /** Key of the translation. */
  label: string
  icon: string
  /** Key of other words that find it. */
  words: string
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
  { group: 'pages', label: 'common.home', icon: 'lucide:house', to: '/', words: 'palette.words.home' },
  {
    group: 'pages',
    label: 'common.liveNow',
    icon: 'lucide:radio',
    to: '/streams',
    words: 'palette.words.streams'
  },
  {
    group: 'pages',
    label: 'common.recordings',
    icon: 'lucide:film',
    to: '/recordings',
    words: 'palette.words.recordings'
  },
  ...(user.value ? getUserCommands(user.value) : getGuestCommands())
])

const getGuestCommands = (): Command[] => [
  {
    group: 'features',
    label: 'common.signIn',
    icon: 'lucide:log-in',
    to: '/login',
    words: 'palette.words.signIn'
  },
  {
    group: 'features',
    label: 'common.signUp',
    icon: 'lucide:user-plus',
    to: '/register',
    words: 'palette.words.signUp'
  }
]

function getUserCommands({ username }: User): Command[] {
  return [
    {
      group: 'pages',
      label: 'common.following',
      icon: 'lucide:users',
      to: '/following',
      words: 'palette.words.following'
    },
    {
      group: 'pages',
      label: 'common.yourChannel',
      icon: 'lucide:user',
      to: `/channels/${username}`,
      words: 'palette.words.channel'
    },
    {
      group: 'pages',
      label: 'common.goLive',
      icon: 'lucide:radio',
      to: '/studio',
      words: 'palette.words.studio'
    },
    {
      group: 'pages',
      label: 'common.statistics',
      icon: 'lucide:chart-column',
      to: '/studio/statistics',
      words: 'palette.words.statistics'
    },
    {
      group: 'pages',
      label: 'ownRecordings.title',
      icon: 'lucide:film',
      to: '/studio/recordings',
      words: 'palette.words.ownRecordings'
    },
    {
      group: 'pages',
      label: 'common.alerts',
      icon: 'lucide:bell-ring',
      to: '/studio/alerts',
      words: 'palette.words.alerts'
    },
    {
      group: 'pages',
      label: 'common.chatOverlay',
      icon: 'lucide:message-square-text',
      to: '/studio/chat',
      words: 'palette.words.chatOverlay'
    },
    {
      group: 'pages',
      label: 'common.settings',
      icon: 'lucide:settings',
      to: '/settings',
      words: 'palette.words.settings'
    },
    {
      group: 'features',
      label: 'studio.create',
      icon: 'lucide:plus',
      to: '/studio#title',
      words: 'palette.words.createStream'
    },
    {
      group: 'features',
      label: 'palette.labels.streamKey',
      icon: 'lucide:key',
      to: '/studio',
      words: 'palette.words.streamKey'
    },
    {
      group: 'features',
      label: 'palette.labels.username',
      icon: 'lucide:pencil',
      to: '/settings#username',
      words: 'palette.words.username'
    },
    {
      group: 'features',
      label: 'palette.labels.email',
      icon: 'lucide:mail',
      to: '/settings#email',
      words: 'palette.words.email'
    },
    {
      group: 'features',
      label: 'palette.labels.picture',
      icon: 'lucide:image',
      to: '/settings',
      words: 'palette.words.picture'
    },
    {
      group: 'features',
      label: 'preferences.title',
      icon: 'lucide:sliders-horizontal',
      to: '/settings#notifiesStreams',
      words: 'palette.words.preferences'
    },
    {
      group: 'features',
      label: 'publishing.title',
      icon: 'lucide:globe',
      to: '/settings#streams',
      words: 'palette.words.publishing'
    },
    {
      group: 'features',
      label: 'live.moderators',
      icon: 'lucide:shield',
      to: '/settings#moderators',
      words: 'palette.words.moderators'
    },
    {
      group: 'features',
      label: 'common.signOut',
      icon: 'lucide:log-out',
      run: signOut,
      words: 'palette.words.signOut'
    }
  ]
}

const query = ref('')
const index = ref(0)

const found = computed(() => {
  const text = query.value.trim()
  const words = simplify(text).split(/\s+/)
  const matching = commands.value.flatMap(command => {
    // English always works too, like in VS Code.
    const inEnglish = (key: string) => t(key, {}, { locale: 'en' })
    const [title, english] = [t(command.label), inEnglish(command.label)]
    const searched = simplify(` ${title} ${t(command.words)} ${english} ${inEnglish(command.words)}`)
    return words.every(word => searched.includes(` ${word}`)) ? { ...command, title, english } : []
  })
  if (!text) return matching
  const title = t('palette.searchFor', { query: text })
  const to = `/search?q=${encodeURIComponent(text)}`
  return [...matching, { group: 'search' as const, title, english: title, icon: 'lucide:search', to, run: undefined }]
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

async function run({ run, to }: Pick<Command, 'run' | 'to'>) {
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

/* Only on a phone, where the field in the header has no room. */
.hint > :deep(svg) {
  display: none;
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

small {
  display: block;
  color: var(--color-text-muted);
  font-size: 0.8125rem;
}

[aria-selected='true'] {
  background: var(--color-raised);
}

@media (width < 48rem), (height < 30rem) {
  .hint {
    position: static;
    display: grid;
    width: 2.75rem;
    padding: 0;
    color: inherit;
    place-items: center;
  }

  .hint > :deep(svg) {
    display: block;
  }

  kbd {
    display: none;
  }

  /* The keyboard takes the lower half. */
  dialog {
    margin-top: calc(0.5rem + env(safe-area-inset-top));
    max-height: calc(100dvh - 1rem);
  }

  dialog[open] {
    display: flex;
    flex-direction: column;
  }

  [role='listbox'] {
    max-height: none;
  }
}
</style>
