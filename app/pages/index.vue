<template>
  <div class="home">
    <h1 class="visually-hidden">Strona główna</h1>

    <EmptyState
      icon="lucide:radio"
      title="Nikt teraz nie nadaje"
      text="Gdy ktoś zacznie, zobaczysz tu obraz i czat. Możesz też zacząć jako pierwszy."
    >
      <AppButton to="/studio" icon="lucide:radio">Rozpocznij transmisję</AppButton>
    </EmptyState>

    <section>
      <h2>Nowe nagrania</h2>
      <NoRecordings />
    </section>
  </div>
</template>

<style scoped>
.home {
  display: grid;
  gap: 2.5rem;
}

h2 {
  margin-bottom: 1.25rem;
}
</style>
