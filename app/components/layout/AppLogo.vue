<template>
  <NuxtLink to="/" class="logo">
    <svg viewBox="0 0 36 32" width="36" height="32" aria-hidden="true">
      <path fill="#ffd02e" d="M20 2H29C33 2 36 5 36 9V17C36 21 33 24 29 24V30L22 24H20Z" />
      <path fill="#2b66f6" d="M7 2H19C23 2 26 5 26 9V17C26 21 23 24 19 24H14L7 30V24C3 24 0 21 0 17V9C0 5 3 2 7 2Z" />
      <path fill="#ffffff" d="M10 8L18 13L10 18Z" />
    </svg>
    <span>BuddyStream</span>
  </NuxtLink>
</template>

<style scoped>
.logo {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.75rem;
  color: var(--color-text);
  font: 600 1.25rem/1.3 var(--font-heading);
}

.logo:hover {
  text-decoration: none;
}
</style>
