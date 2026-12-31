<template>
  <select v-model="language" :aria-label="$t('common.language')">
    <option v-for="{ code, name } in locales" :key="code" :value="code" :lang="code">{{ name }}</option>
  </select>
</template>

<script setup lang="ts">
const { locale, locales, setLocale, t } = useI18n()
const { isLoggedIn } = storeToRefs(useUserStore())
const { change } = useSettingsStore()
const { show } = useSnackbar()

/** Remembered in a cookie, and in the account of a signed-in user. */
const language = computed({ get: () => locale.value, set: choose })

async function choose(code: typeof locale.value) {
  await setLocale(code)
  if (!isLoggedIn.value) return
  try {
    await change('language', code)
  } catch {
    show(t('common.notSaved'))
  }
}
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
