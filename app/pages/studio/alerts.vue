<template>
  <div>
    <h1>{{ $t('common.alerts') }}</h1>

    <div class="columns">
      <div class="column">
        <BasePanel v-for="alert in alerts" :key="alert.kind" :title="$t(`alerts.kinds.${alert.kind}`)">
          <AlertImage :alert />
          <AlertSound :alert />
          <AlertForm :alert />
        </BasePanel>
      </div>

      <div class="column">
        <BasePanel :title="$t('alerts.add')">
          <BaseCopyField :label="$t('alerts.address')" :value="address" />
          <ol>
            <li>{{ $t('alerts.step1') }}</li>
            <li>{{ $t('alerts.step2') }}</li>
            <li>{{ $t('alerts.step3') }}</li>
            <li>{{ $t('alerts.step4') }}</li>
          </ol>
          <p>{{ $t('alerts.note') }}</p>
        </BasePanel>
        <div class="live">
          <BasePanel :title="$t('alerts.preview')">
            <OverlayPreview :address :title="$t('alerts.previewTitle')" />
            <p>
              {{ $t('alerts.previewText') }}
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
const { t } = useI18n()
useHead({ title: () => t('common.alerts') })

const address = useOverlayAddress('alerts')

const { data: alerts, error } = await useAsyncData('alerts', useAlertsApi().getAll)
if (error.value) throw createError({ status: 500, message: t('alerts.failed'), fatal: true })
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
  grid-template-columns: minmax(0, 1fr);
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

@media (height < 30rem) {
  .live {
    position: static;
  }
}
</style>
