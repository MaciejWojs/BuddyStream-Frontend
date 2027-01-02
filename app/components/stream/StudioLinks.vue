<template>
  <div class="links">
    <BaseButton to="/studio/alerts" variant="secondary" icon="lucide:bell-ring">{{ $t('common.alerts') }}</BaseButton>
    <BaseButton to="/studio/chat" variant="secondary" icon="lucide:message-square-text">{{
      $t('common.chatOverlay')
    }}</BaseButton>
    <BaseButton to="/studio/recordings" variant="secondary" icon="lucide:film">{{
      $t('ownRecordings.title')
    }}</BaseButton>
    <BaseButton to="/studio/statistics" variant="secondary" icon="lucide:chart-column">{{
      $t('common.statistics')
    }}</BaseButton>
  </div>
</template>

<style scoped>
.links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

@media (width < 60rem), (height < 30rem) {
  .links {
    display: grid;
    width: 100%;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (36rem <= width < 60rem) {
  .links {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
</style>
