<template>
  <div>
    <h1>Alerty w OBS</h1>

    <div class="columns">
      <div class="column">
        <BasePanel v-for="alert in alerts" :key="alert.kind" :title="alertTitles[alert.kind]">
          <AlertImage :alert />
          <AlertSound :alert />
          <AlertForm :alert />
        </BasePanel>
      </div>

      <div class="column">
        <BasePanel title="Dodaj alerty do OBS">
          <BaseCopyField label="Adres alertów" :value="address" />
          <ol>
            <li>W OBS dodaj źródło „Przeglądarka”.</li>
            <li>Wklej adres i ustaw rozmiar swojego obrazu, np. 1920 na 1080.</li>
            <li>Zaznacz „Kontroluj dźwięk przez OBS”, żeby ustawiać głośność alertów w mikserze.</li>
            <li>Umieść to źródło nad pozostałymi.</li>
          </ol>
          <p>Po zmianie nazwy użytkownika wklej w OBS nowy adres. Czcionkę i kolory zmienisz tam polem „Własny CSS”.</p>
        </BasePanel>
        <div class="live">
          <BasePanel title="Podgląd">
            <AlertPreview :address />
            <p>
              Próbny alert pokazuje zapisaną treść, tu i w OBS. Dźwięk słychać tylko w OBS. Jeśli nadajesz, zobaczą go
              też widzowie.
            </p>
          </BasePanel>
          <AlertQueue />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth', compactNav: true })
useHead({ title: 'Alerty w OBS' })

const { user } = storeToRefs(useUserStore())
const { apiBase } = useRuntimeConfig().public
const { origin } = useRequestURL()
const address = computed(() => new URL(`${apiBase}/alerts/${user.value?.username}`, origin).href)

const { data: alerts, error } = await useAsyncData('alerts', useAlertsApi().getAll)
if (error.value) throw createError({ status: 500, message: 'Nie udało się pobrać alertów', fatal: true })
</script>

<style scoped>
h1 {
  margin-bottom: 1.5rem;
}

.columns {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem;
}

.column {
  display: grid;
  align-content: start;
  gap: 1.5rem;
}

/* Next to the form that is being tested. */
.live {
  display: grid;
  gap: 1.5rem;
  position: sticky;
  top: calc(var(--header-height) + 1.5rem);
}

ol {
  display: grid;
  gap: 0.25rem;
  margin: 1.25rem 0;
  padding-left: 1.25rem;
}

p {
  color: var(--color-text-muted);
}

iframe + p {
  margin-top: 0.75rem;
}

@media (width < 48rem) {
  .columns {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
