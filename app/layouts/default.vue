<template>
  <div class="shell" :class="{ compact: $route.meta.compactNav }">
    <a href="#main" class="skip">Przejdź do treści</a>

    <header>
      <AppLogo />
      <div class="account">
        <template v-if="user">
          <AppButton to="/studio" icon="lucide:radio">Nadawaj</AppButton>
          <NuxtLink to="/settings" class="profile" aria-label="Ustawienia konta" title="Ustawienia konta">
            <UserAvatar :name="user.username" :avatar-key="user.avatar_key" :placeholder="user.avatar_placeholder" />
          </NuxtLink>
        </template>
        <template v-else>
          <NuxtLink to="/login">Zaloguj się</NuxtLink>
          <AppButton to="/register">Załóż konto</AppButton>
        </template>
      </div>
    </header>

    <nav aria-label="Główna nawigacja">
      <NuxtLink v-for="link in links" :key="link.to" :to="link.to" :title="link.label">
        <Icon :name="link.icon" size="1.5rem" aria-hidden="true" />
        <span>{{ link.label }}</span>
      </NuxtLink>
    </nav>

    <main id="main" tabindex="-1">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
const { user } = storeToRefs(useUserStore())

const links = computed(() => [
  { to: '/', label: 'Główna', icon: 'lucide:house' },
  ...(user.value ? [{ to: '/following', label: 'Obserwowani', icon: 'lucide:users' }] : []),
  { to: '/recordings', label: 'Nagrania', icon: 'lucide:film' }
])
</script>

<style scoped>
.shell {
  --header-height: 4.5rem;

  display: grid;
  grid-template: var(--header-height) 1fr / 16rem minmax(0, 1fr);
  min-height: 100vh;
}

.compact {
  grid-template-columns: 4.5rem minmax(0, 1fr);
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
  display: flex;
  grid-column: 1 / -1;
  align-items: center;
  justify-content: space-between;
  padding: 0 1.5rem;
  border-bottom: 1px solid var(--color-line);
  background: var(--color-background);
}

.account {
  display: flex;
  align-items: center;
  gap: 1.5rem;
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
  height: calc(100vh - var(--header-height));
  padding: 1rem;
  border-right: 1px solid var(--color-line);
}

nav a {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.75rem;
  padding: 0 0.75rem;
  border-radius: var(--radius);
  color: var(--color-text);
  font-size: 0.875rem;
}

nav a:hover,
nav .router-link-exact-active {
  background: var(--color-raised);
  text-decoration: none;
}

nav .router-link-exact-active :deep(svg) {
  color: var(--color-brand-text);
}

.compact nav {
  padding: 1rem 0.75rem;
}

.compact nav span {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

main {
  padding: 2rem;
}

main:focus {
  outline: none;
}
</style>
