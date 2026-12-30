<template>
  <BasePanel title="Kolejka alertów">
    <p v-if="!shown.length">Żaden alert nie czeka na pokazanie.</p>
    <ul v-else aria-label="Alerty w kolejce">
      <li v-for="{ id, kind, nick, playing } in shown" :key="id">
        <span class="state">{{ playing ? 'Teraz' : 'Czeka' }}</span>
        <span class="alert">{{ alertTitles[kind] }}: {{ nick }}</span>
        <BaseIconButton
          :icon="playing ? 'lucide:skip-forward' : 'lucide:x'"
          :label="`${playing ? 'Pomiń' : 'Usuń z kolejki'}: ${alertTitles[kind]}, ${nick}`"
          @click="change(() => alerts.removeQueued(id))"
        />
      </li>
    </ul>
    <BaseButton v-if="queue?.waiting.length" variant="outline" icon="lucide:trash-2" @click="change(alerts.clearQueue)">
      Wyczyść kolejkę
    </BaseButton>
  </BasePanel>
</template>

<script setup lang="ts">
const alerts = useAlertsApi()
const snackbar = useSnackbar()
const queue = useAlertQueue()
const shown = computed(() => {
  const { playing = null, waiting = [] } = queue.value ?? {}
  return [...(playing ? [{ ...playing, playing: true }] : []), ...waiting.map(alert => ({ ...alert, playing: false }))]
})

/** The new queue comes as an event. */
async function change(send: () => Promise<unknown>) {
  try {
    await send()
  } catch {
    snackbar.show('Nie udało się zmienić kolejki. Spróbuj ponownie za chwilę.')
  }
}
</script>

<style scoped>
ul {
  display: grid;
  max-height: 12rem;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
}

li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.state {
  min-width: 3rem;
  color: var(--color-text-muted);
  font-size: 0.8125rem;
}

.alert {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

ul + button {
  margin-top: 0.75rem;
}

p {
  color: var(--color-text-muted);
}
</style>
