<template>
  <header>
    <AppLogo />
    <div v-if="user" class="account">
      <span>{{ user.username }}</span>
      <AppButton @click="signOut">Wyloguj się</AppButton>
    </div>
    <nav v-else class="account" aria-label="Konto">
      <NuxtLink to="/login">Zaloguj się</NuxtLink>
      <NuxtLink to="/register">Załóż konto</NuxtLink>
    </nav>
  </header>
  <main>
    <slot />
  </main>
</template>

<script setup lang="ts">
const userStore = useUserStore()
const { user } = storeToRefs(userStore)

async function signOut() {
  await userStore.logout()
  await navigateTo('/login')
}
</script>

<style scoped>
header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.75rem 1.5rem;
  background: var(--color-surface);
}

.account {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

main {
  padding: 2rem 1.5rem;
}
</style>
