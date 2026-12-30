<template>
  <BaseButton
    variant="outline"
    icon="lucide:play"
    :pending
    :aria-label="`Wyślij próbny alert: ${alertTitles[kind]}`"
    @click="test"
  >
    Wyślij próbny alert
  </BaseButton>
</template>

<script setup lang="ts">
const { kind } = defineProps<{ kind: AlertKind }>()

const alerts = useAlertsApi()
const snackbar = useSnackbar()
const pending = ref(false)

async function test() {
  pending.value = true
  try {
    await alerts.test(kind)
  } catch {
    snackbar.show('Nie udało się wysłać alertu. Spróbuj ponownie za chwilę.')
  } finally {
    pending.value = false
  }
}
</script>
