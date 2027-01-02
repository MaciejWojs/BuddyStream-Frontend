<template>
  <div class="shell" :class="{ compact: $route.meta.compactNav, immersive: $route.meta.immersive }">
    <a href="#main" class="skip">{{ $t('app.skip') }}</a>

    <header>
      <AppLogo />
      <SearchBox />
      <div class="account">
        <LanguageSelect class="language" />
        <template v-if="user">
          <BaseButton :to="studio.to" :icon="studio.icon" class="go-live" :class="{ 'on-air': live }">{{
            studio.label
          }}</BaseButton>
          <NotificationsMenu />
          <NuxtLink
            :to="`/channels/${user.username}`"
            class="profile"
            :aria-label="$t('common.yourChannel')"
            :title="$t('common.yourChannel')"
          >
            <UserAvatar :name="user.username" :avatar-key="user.avatar_key" :placeholder="user.avatar_placeholder" />
          </NuxtLink>
        </template>
        <template v-else>
          <NuxtLink to="/login" class="sign-in">{{ $t('common.signIn') }}</NuxtLink>
          <BaseButton to="/register" class="sign-up">{{ $t('common.signUp') }}</BaseButton>
        </template>
      </div>
    </header>

    <nav :aria-label="$t('app.navigation')">
      <NuxtLink v-for="link in links" :key="link.to" :to="link.to" :title="link.label">
        <Icon :name="link.icon" size="1.5rem" aria-hidden="true" />
        <span>{{ link.label }}</span>
      </NuxtLink>
      <!-- On a phone in place of the button in the header. -->
      <NuxtLink v-if="user" :to="studio.to" class="go-live-tab" :class="{ 'on-air': live }">
        <Icon :name="studio.icon" size="1.5rem" aria-hidden="true" />
        <span>{{ studio.short }}</span>
      </NuxtLink>

      <section v-if="user">
        <h2>{{ $t('app.followed') }}</h2>
        <ChannelRow v-for="{ owner } in following" :key="owner.id" :owner :stream="getStream(owner)" />
        <p v-if="!following.length">{{ $t('app.nobodyFollowed') }}</p>
      </section>
    </nav>

    <main id="main" tabindex="-1">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const { user } = storeToRefs(useUserStore())
const followingStore = useFollowingStore()
const { items: following } = storeToRefs(followingStore)
// Also after somebody else has signed in. The page works without the list as well.
if (user.value) await callOnce('following', () => followingStore.load().catch(() => {}), { mode: 'navigation' })
const liveStreams = useLiveStreamsStore()
const { items: streams } = storeToRefs(liveStreams)
// Also after coming back from the pages without this layout.
await callOnce('live-streams', liveStreams.load, { mode: 'navigation' })
useRefreshing(liveStreams.load)

function getStream(owner: UserSummary) {
  return streams.value.find(stream => stream.owner.id === owner.id)
}

const ownChannel = useOwnChannelStore()
const { stream: ownStream, live } = storeToRefs(ownChannel)
// After a failure the old one stays.
const loadOwnChannel = () => ownChannel.load().catch(() => {})
// The pages do not wait for it.
onMounted(loadOwnChannel)
useRefreshing(loadOwnChannel)
/** Says from every page that the user is live, above all while they are the only one who knows. */
const studio = computed(() => {
  if (!live.value) return { to: '/studio', icon: 'lucide:radio', label: t('common.goLive'), short: t('common.goLive') }
  return ownStream.value?.publishedAt
    ? { to: '/studio', icon: 'lucide:radio', label: t('studio.youAreLive'), short: t('common.live') }
    : { to: '/studio', icon: 'lucide:eye-off', label: t('live.broadcasting'), short: t('live.private') }
})

const links = computed(() => [
  { to: '/', label: t('common.home'), icon: 'lucide:house' },
  ...(user.value ? [{ to: '/following', label: t('common.following'), icon: 'lucide:users' }] : []),
  { to: '/recordings', label: t('common.recordings'), icon: 'lucide:film' }
])
</script>

<style scoped>
.shell {
  --header-height: 4.5rem;
  --nav-width: 16rem;
  --page-padding: 2rem;
  /* What is left for a page that fills the window. */
  --page-height: calc(100dvh - var(--header-height));

  display: grid;
  grid-template: var(--header-height) 1fr / var(--nav-width) minmax(0, 1fr);
  min-height: 100dvh;
}

.compact {
  --nav-width: 4.5rem;
}

.skip {
  position: fixed;
  z-index: 2;
  top: -4rem;
  left: 1rem;
  padding: 0.75rem 1rem;
  border-radius: var(--radius);
  background: var(--color-surface);
}

.skip:focus {
  top: 1rem;
}

header {
  position: sticky;
  z-index: 1;
  top: 0;
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: 1fr minmax(12rem, 27.5rem) 1fr;
  align-items: center;
  gap: 1.5rem;
  padding: 0 1.5rem;
  border-bottom: 1px solid var(--color-line);
  background: var(--color-background);
}

.account {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 1rem;
}

/* Not on .account, because the notifications would inherit it. */
.account > a {
  white-space: nowrap;
}

header .on-air {
  background: var(--color-live);
  color: var(--color-on-live);
}

header .on-air:hover {
  filter: brightness(1.05);
}

nav > .on-air :deep(svg) {
  color: var(--color-live-text);
}

.profile {
  display: flex;
  border-radius: 50%;
}

.profile:hover {
  text-decoration: none;
}

nav {
  position: sticky;
  top: var(--header-height);
  display: flex;
  flex-direction: column;
  align-self: start;
  gap: 0.25rem;
  height: var(--page-height);
  overflow-y: auto;
  padding: 1rem 0.75rem;
  container: nav / inline-size;
  border-right: 1px solid var(--color-line);
}

nav > a {
  flex: none;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.75rem;
  padding: 0 0.75rem;
  border-radius: var(--radius);
  color: var(--color-text);
  font-size: 0.875rem;
}

nav > a:hover,
nav > .router-link-exact-active {
  background: var(--color-raised);
  text-decoration: none;
}

nav > .router-link-exact-active :deep(svg) {
  color: var(--color-brand-text);
}

nav > .go-live-tab {
  display: none;
}

nav section {
  margin-top: 1rem;
}

nav h2,
nav section p {
  padding: 0 0.5rem 0.5rem;
  color: var(--color-text-muted);
  font: 600 0.8125rem/1.4 var(--font-body);
}

nav section p {
  font-weight: 400;
}

/* Icons only: on pages that need the width, and in a narrow window. */
@container nav (width < 6rem) {
  nav section {
    margin: 0.5rem -0.5rem 0;
    padding-top: 0.5rem;
    border-top: 1px solid var(--color-line);
  }

  nav section :deep(a) {
    position: relative;
    justify-content: center;
  }

  /* Only the dot that says somebody is live is left of the row. */
  nav section :deep(.viewers) {
    position: absolute;
    right: 0.375rem;
    bottom: 0.375rem;
    width: 0.75rem;
    height: 0.75rem;
    overflow: hidden;
    border: 2px solid var(--color-background);
    background: var(--color-live);
    font-size: 0;
    border-radius: 50%;
  }

  nav section :deep(.text),
  nav h2,
  nav section p,
  nav > a span {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
}

main {
  min-width: 0;
  padding: var(--page-padding);
}

main:focus {
  outline: none;
}

@media (width < 60rem) {
  .shell {
    --nav-width: 4.5rem;
  }
}

@media (width < 48rem), (height < 30rem) {
  .shell {
    --page-padding: 1rem;
  }

  header {
    grid-template-columns: 1fr auto auto;
    gap: 0;
    padding: 0 max(0.5rem, env(safe-area-inset-right)) 0 max(1rem, env(safe-area-inset-left));
  }

  .account {
    gap: 0;
  }

  .language,
  .go-live,
  .sign-up {
    display: none;
  }

  .sign-in,
  .profile {
    display: flex;
    align-items: center;
    min-height: 2.75rem;
    padding: 0 0.25rem;
  }
}

/* A phone on its side is as wide as a small window, but has no height to spare. */
@media (height < 30rem) {
  .shell {
    --header-height: 3.5rem;
    --nav-width: calc(4.5rem + env(safe-area-inset-left));
  }

  nav {
    padding-left: calc(0.75rem + env(safe-area-inset-left));
  }

  main {
    padding-right: max(var(--page-padding), env(safe-area-inset-right));
  }

  nav > .go-live-tab {
    display: flex;
  }
}

@media (width < 48rem) and (height >= 30rem) {
  .shell {
    --header-height: 4rem;
    --bar-height: calc(4rem + env(safe-area-inset-bottom));
    --page-height: calc(100dvh - var(--header-height) - var(--bar-height));

    grid-template: calc(var(--header-height) + env(safe-area-inset-top)) 1fr var(--bar-height) / minmax(0, 1fr);
  }

  header {
    padding-top: env(safe-area-inset-top);
  }

  nav {
    z-index: 1;
    grid-row: 3;
    inset: auto 0 0;
    flex-direction: row;
    gap: 0;
    height: auto;
    padding: 0 0 env(safe-area-inset-bottom);
    overflow: visible;
    border-top: 1px solid var(--color-line);
    border-right: 0;
    background: var(--color-surface);
  }

  nav > a,
  nav > .go-live-tab {
    display: flex;
    flex: 1;
    flex-direction: column;
    justify-content: center;
    gap: 0.25rem;
    padding: 0;
    border-radius: 0;
    color: var(--color-text-muted);
    font-size: 0.8125rem;
    line-height: 1.4;
  }

  nav > a:hover,
  nav > .router-link-exact-active {
    background: none;
  }

  nav > .router-link-exact-active {
    color: var(--color-brand-text);
  }

  nav section {
    display: none;
  }
}

/* A page that shows one video gets the whole window, also under the notch. */
@media (width < 48rem), (height < 30rem) {
  .shell.immersive {
    --page-height: 100dvh;

    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
  }

  .immersive > header,
  .immersive > nav {
    display: none;
  }

  .immersive > main {
    padding-right: var(--page-padding);
  }
}

/* The smallest phones. */
@media (width < 21.5rem) {
  header :deep(.logo span) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
}
</style>
