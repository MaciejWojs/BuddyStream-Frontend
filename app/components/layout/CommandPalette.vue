<template>
  <button
    type="button"
    class="hint"
    title="Szukaj stron i funkcji"
    :aria-keyshortcuts="formatForAria(HOTKEY, { platform })"
    @click="open"
  >
    <span class="visually-hidden">Szukaj stron i funkcji</span>
    <kbd>{{ formatForDisplay(HOTKEY, { platform }) }}</kbd>
  </button>

  <dialog ref="dialog" aria-label="Szukaj stron i funkcji" closedby="any" @close="query = ''">
    <form @submit.prevent="active && run(active)">
      <Icon name="lucide:search" size="1.25rem" aria-hidden="true" />
      <input
        ref="input"
        v-model="query"
        role="combobox"
        aria-label="Strona lub funkcja"
        aria-autocomplete="list"
        aria-expanded="true"
        aria-controls="commands"
        :aria-activedescendant="active && `command-${found.indexOf(active)}`"
        placeholder="Czego szukasz?"
        autocomplete="off"
        spellcheck="false"
        enterkeyhint="go"
        autofocus
      />
    </form>

    <div id="commands" role="listbox" aria-label="Wyniki">
      <div v-for="(items, group) in groups" :key="group" role="group" :aria-label="group">
        <p aria-hidden="true">{{ group }}</p>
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

type Command = {
  group: 'Strony' | 'Funkcje' | 'Wyszukiwarka'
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
  { group: 'Strony', label: 'Główna', icon: 'lucide:house', to: '/', words: 'start' },
  { group: 'Strony', label: 'Na żywo teraz', icon: 'lucide:radio', to: '/streams', words: 'transmisje' },
  { group: 'Strony', label: 'Nagrania', icon: 'lucide:film', to: '/recordings', words: 'wideo powtórki' },
  ...(user.value ? getUserCommands(user.value) : guestCommands)
])

const guestCommands: Command[] = [
  { group: 'Funkcje', label: 'Zaloguj się', icon: 'lucide:log-in', to: '/login', words: 'logowanie' },
  { group: 'Funkcje', label: 'Załóż konto', icon: 'lucide:user-plus', to: '/register', words: 'rejestracja' }
]

function getUserCommands({ username }: User): Command[] {
  return [
    { group: 'Strony', label: 'Obserwowani', icon: 'lucide:users', to: '/following', words: 'kanały' },
    { group: 'Strony', label: 'Twój kanał', icon: 'lucide:user', to: `/channels/${username}`, words: 'profil' },
    { group: 'Strony', label: 'Nadawaj', icon: 'lucide:radio', to: '/studio', words: 'studio transmisja' },
    { group: 'Strony', label: 'Statystyki', icon: 'lucide:chart-column', to: '/studio/statistics', words: 'widzowie' },
    { group: 'Strony', label: 'Alerty w OBS', icon: 'lucide:bell-ring', to: '/studio/alerts', words: 'powiadomienia' },
    { group: 'Strony', label: 'Ustawienia konta', icon: 'lucide:settings', to: '/settings', words: 'profil' },
    { group: 'Funkcje', label: 'Utwórz transmisję', icon: 'lucide:plus', to: '/studio#title', words: 'nowa zacznij' },
    { group: 'Funkcje', label: 'Pokaż klucz transmisji', icon: 'lucide:key', to: '/studio', words: 'obs serwer adres' },
    {
      group: 'Funkcje',
      label: 'Zmień nazwę użytkownika',
      icon: 'lucide:pencil',
      to: '/settings#username',
      words: 'nick'
    },
    { group: 'Funkcje', label: 'Zmień e-mail', icon: 'lucide:mail', to: '/settings#email', words: 'email mail adres' },
    {
      group: 'Funkcje',
      label: 'Zmień zdjęcie profilowe',
      icon: 'lucide:image',
      to: '/settings',
      words: 'avatar awatar'
    },
    { group: 'Funkcje', label: 'Moderatorzy czatu', icon: 'lucide:shield', to: '/settings#moderators', words: 'dodaj' },
    { group: 'Funkcje', label: 'Wyloguj się', icon: 'lucide:log-out', run: signOut, words: 'wylogowanie' }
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
      group: 'Wyszukiwarka',
      label: `Szukaj „${text}” wśród kanałów i transmisji`,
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
