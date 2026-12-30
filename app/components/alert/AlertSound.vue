<template>
  <div class="sound">
    <audio v-if="soundKey" :src="`${assetsBase}/${soundKey}`" controls aria-label="Dźwięk alertu" />
    <BaseFilePicker accept=".wav,.mp3,.flac" :messages :upload>
      {{ soundKey ? 'Zmień dźwięk' : 'Dodaj dźwięk' }}
    </BaseFilePicker>
    <BaseButton v-if="soundKey" variant="outline" icon="lucide:trash-2" :pending @click="remove"
      >Usuń dźwięk</BaseButton
    >
    <p v-else>WAV, MP3 lub FLAC, do 30 sekund</p>
  </div>
</template>

<script setup lang="ts">
/** The sound of one kind of alerts, saved as soon as it is chosen. */
const { alert } = defineProps<{ alert: Alert }>()

const { assetsBase } = useRuntimeConfig().public
const alerts = useAlertsApi()
const snackbar = useSnackbar()
const soundKey = ref(alert.sound_key)
const pending = ref(false)
const messages = {
  'alert.sound.too_long': 'Ten dźwięk jest za długi. Może trwać najwyżej 30 sekund.',
  'alert.sound.too_large': 'Ten plik jest za duży. Dźwięk może mieć najwyżej 12 MB.',
  422: 'Nie udało się odczytać tego dźwięku. Wybierz plik WAV, MP3 lub FLAC.'
}

async function upload(sound: File) {
  soundKey.value = (await alerts.changeSound(alert.kind, sound)).sound_key
}

async function remove() {
  pending.value = true
  try {
    await alerts.removeSound(alert.kind)
    soundKey.value = null
  } catch {
    snackbar.show('Nie udało się usunąć dźwięku. Spróbuj ponownie za chwilę.')
  } finally {
    pending.value = false
  }
}
</script>

<style scoped>
.sound {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}

audio {
  width: 100%;
  height: 2.5rem;
}

p {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
}
</style>
