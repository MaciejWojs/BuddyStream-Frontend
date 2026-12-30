<template>
  <BaseButton
    variant="outline"
    icon="lucide:play"
    :pending
    :aria-label="$t('alerts.testWhat', { what: $t(`alerts.kinds.${kind}`) })"
    @click="test"
  >
    {{ $t('alerts.test') }}
  </BaseButton>
</template>

<script setup lang="ts">
const { kind } = defineProps<{ kind: AlertKind }>()

const { t } = useI18n()
const alerts = useAlertsApi()
const snackbar = useSnackbar()
const pending = ref(false)

async function test() {
  pending.value = true
  try {
    await alerts.test(kind)
  } catch {
    snackbar.show(t('alerts.testFailed'))
  } finally {
    pending.value = false
  }
}
</script>
