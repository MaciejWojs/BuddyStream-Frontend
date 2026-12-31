<template>
  <div class="sound">
    <audio v-if="soundKey" :src="`${assetsBase}/${soundKey}`" controls :aria-label="$t('alerts.sound')" />
    <BaseFilePicker accept=".wav,.mp3,.flac" :messages :upload>
      {{ soundKey ? $t('alerts.changeSound') : $t('alerts.addSound') }}
    </BaseFilePicker>
    <BaseButton v-if="soundKey" variant="outline" icon="lucide:trash-2" @click="remove">{{
      $t('alerts.removeSound')
    }}</BaseButton>
    <p v-else>{{ $t('alerts.soundHint') }}</p>
  </div>
</template>

<script setup lang="ts">
/** The sound of one kind of alerts, saved as soon as it is chosen. */
const { alert } = defineProps<{ alert: Alert }>()

const { t } = useI18n()
const { assetsBase } = useRuntimeConfig().public
const alerts = useAlertsApi()
const snackbar = useSnackbar()
const soundKey = ref(alert.sound_key)
const messages = computed(() => ({
  'alert.sound.too_long': t('alerts.soundLong'),
  'alert.sound.too_large': t('alerts.soundLarge'),
  422: t('alerts.soundInvalid')
}))

async function upload(sound: File) {
  soundKey.value = (await alerts.changeSound(alert.kind, sound)).sound_key
}

async function remove() {
  const removed = soundKey.value
  soundKey.value = null
  await snackbar.announce(t('alerts.soundRemoved'), alerts.removeSound(alert.kind), {
    describe: () => {
      soundKey.value = removed
      return t('alerts.removeSoundFailed')
    }
  })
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
