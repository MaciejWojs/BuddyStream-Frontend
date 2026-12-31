<template>
  <div>
    <h1>{{ $t('common.chatOverlay') }}</h1>

    <div class="columns">
      <BasePanel :title="$t('chatOverlay.add')">
        <BaseCopyField :label="$t('chatOverlay.address')" :value="address" />
        <ol>
          <li>{{ $t('alerts.step1') }}</li>
          <li>{{ $t('chatOverlay.step2') }}</li>
          <li>{{ $t('alerts.step4') }}</li>
        </ol>
        <p>{{ $t('chatOverlay.note') }}</p>
      </BasePanel>

      <BasePanel :title="$t('alerts.preview')">
        <OverlayPreview :address :title="$t('chatOverlay.previewTitle')" />
        <p>{{ $t('chatOverlay.previewText') }}</p>
        <BaseButton variant="outline" icon="lucide:play" :pending @click="test">{{
          $t('chatOverlay.test')
        }}</BaseButton>
      </BasePanel>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth', compactNav: true })
const { t } = useI18n()
useHead({ title: () => t('common.chatOverlay') })

const address = useOverlayAddress('chat')

const { send } = useSessionApi()
const snackbar = useSnackbar()
const pending = ref(false)

async function test() {
  pending.value = true
  try {
    await send('/users/me/chat-overlay/test', { method: 'POST', body: { body: t('chatOverlay.example') } })
  } catch {
    snackbar.show(t('chatOverlay.testFailed'))
  } finally {
    pending.value = false
  }
}
</script>

<style scoped>
h1 {
  margin-bottom: 1.5rem;
}

.columns {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 1.5rem;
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
  margin: 0.75rem 0;
}

@media (width < 48rem) {
  .columns {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
