<template>
  <div class="stream">
    <div class="picture">
      <h1 class="visually-hidden">Transmisja</h1>
      <Icon name="lucide:radio" size="3rem" aria-hidden="true" />
      <p>{{ notices[status] }}</p>
    </div>
    <ChatPanel :messages :status :send :remove @retry="join" />
  </div>
</template>

<script setup lang="ts">
// The chat is only for signed-in users.
definePageMeta({ middleware: 'auth', compactNav: true, key: route => route.fullPath })
useHead({ title: 'Transmisja' })

const { messages, status, join, send, remove } = useChat(useRoute().params.id as string)

const notices = {
  connecting: 'Sprawdzamy transmisję…',
  joined: 'Transmisja trwa. Podglądu wideo jeszcze tu nie ma, ale czat już działa.',
  not_live: 'Transmisja jeszcze nie ruszyła albo już się skończyła.',
  not_found: 'Nie ma takiej transmisji. Sprawdź, czy adres jest pełny.',
  failed: 'Nie udało się połączyć z transmisją.'
}
</script>

<style scoped>
/* Fills the area next to the navigation, without the padding of the page. */
.stream {
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr) 21.5rem;
  height: calc(100vh - var(--header-height));
  margin: -2rem;
}

.picture {
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 1rem;
  padding: 2rem;
  color: var(--color-text-muted);
  text-align: center;
}
</style>
