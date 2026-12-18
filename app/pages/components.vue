<template>
  <!-- Every shared component with sample data. Left out of production builds, see nuxt.config.ts. -->
  <div class="gallery">
    <h1>Komponenty</h1>

    <AppPanel title="Przyciski">
      <div class="row">
        <AppButton icon="lucide:radio">Główny</AppButton>
        <AppButton variant="secondary" icon="lucide:upload">Drugi</AppButton>
        <AppButton variant="outline" icon="lucide:log-out">Z ramką</AppButton>
        <AppButton pending>W toku</AppButton>
      </div>
    </AppPanel>

    <AppPanel title="Awatary i odznaki">
      <div class="row">
        <UserAvatar name="maciek" :size="1.75" />
        <UserAvatar name="kasia_w" />
        <UserAvatar name="bartek99" :size="6" />
        <StatusBadge live />
        <StatusBadge label="1:12:09" />
        <StatusBadge label="Czeka na sygnał" />
      </div>
    </AppPanel>

    <AppPanel title="Pola">
      <FormField name="sample" label="Etykieta" hint="Pomoc" :limit="255" />
      <FormField name="sampleText" label="Dłuższy tekst" multiline :limit="255" />
    </AppPanel>

    <section>
      <h2>Karty transmisji</h2>
      <div class="cards">
        <StreamCard to="/components" title="backend streamow, poprawiam testy" username="maciek" live note="3 widzów" />
        <StreamCard to="/components" title="Untitled Stream" username="kasia_w" duration="0:00:41" note="Wczoraj" />
        <StreamCard
          to="/components"
          title="testuje czy dluzszy tytul sie zmiesci bo backend pozwala na 255 znakow a ja nie wiem jak to bedzie wygladac"
          username="nazwa_uzytkownika_ktora_jest_naprawde_dluga"
          duration="1:12:09"
          note="3 dni temu"
        />
      </div>
    </section>

    <AppPanel title="Obserwowane kanały">
      <div class="narrow">
        <ChannelRow to="/components" username="kasia_w" stream-title="Untitled Stream" :viewers="1284" />
        <ChannelRow to="/components" username="bartek99" />
      </div>
    </AppPanel>

    <AppPanel title="Wiadomości">
      <ul class="narrow">
        <ChatMessageItem author="kasia_w" :message="{ body: 'jest, wycisz i odcisz', createdAt }" />
        <ChatMessageItem author="bartek99" :message="{ body: 'a'.repeat(60), createdAt, updatedAt: createdAt }" />
        <ChatMessageItem author="maciek" :message="{ body: 'moja wiadomość', createdAt }" removable />
      </ul>
    </AppPanel>

    <EmptyState icon="lucide:users" title="Pusty stan" text="Mówi, czego tu brakuje i skąd się weźmie.">
      <AppButton>Działanie</AppButton>
    </EmptyState>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Komponenty' })

const createdAt = '2026-12-18T19:14:00.000Z'
</script>

<style scoped>
.gallery {
  display: grid;
  gap: 1.5rem;
}

.row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: 1.5rem;
  margin-top: 1.25rem;
}

.narrow {
  max-width: 21.5rem;
  margin: 0;
  padding: 0;
}
</style>
