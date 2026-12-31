<template>
  <select v-model="language" :aria-label="$t('common.language')">
    <option v-for="{ code, name } in locales" :key="code" :value="code" :lang="code">{{ name }}</option>
  </select>
</template>

<script setup lang="ts">
const { locale, locales, setLocale } = useI18n()

/** Also remembered in a cookie. */
const language = computed({ get: () => locale.value, set: setLocale })
</script>

<style scoped>
select {
  height: 2.75rem;
  padding: 0 0.5rem;
  border: 1px solid var(--color-field-line);
  border-radius: var(--radius);
  background: var(--color-surface);
  color: inherit;
  font: inherit;
  cursor: pointer;
}
</style>
