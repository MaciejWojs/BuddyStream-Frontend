<template>
  <!-- Every shared component with sample data. Left out of production builds, see nuxt.config.ts. -->
  <div class="gallery">
    <h1>Komponenty</h1>

    <BasePanel title="Przyciski">
      <div class="row">
        <BaseButton icon="lucide:radio">Główny</BaseButton>
        <BaseButton variant="secondary" icon="lucide:upload">Drugi</BaseButton>
        <BaseButton variant="outline" icon="lucide:log-out">Z ramką</BaseButton>
        <BaseButton variant="danger">Koniec</BaseButton>
        <BaseButton pending>W toku</BaseButton>
      </div>
    </BasePanel>

    <BasePanel title="Awatary i odznaki">
      <div class="row">
        <UserAvatar name="maciek" :size="1.75" />
        <UserAvatar name="kasia_w" />
        <UserAvatar name="bartek99" :size="6" />
        <StatusBadge live />
        <StatusBadge label="1:12:09" />
        <StatusBadge label="Czeka na sygnał" />
      </div>
    </BasePanel>

    <BasePanel title="Pola">
      <BaseField name="sample" label="Etykieta" hint="Pomoc" :limit="255" />
      <BaseField name="sampleText" label="Dłuższy tekst" multiline :limit="255" />
    </BasePanel>

    <section>
      <h2>Karty transmisji</h2>
      <div class="cards">
        <StreamCard :item="stream" />
        <StreamCard :item="recording" />
        <StreamCard :item="{ ...recording, title: longTitle }" />
      </div>
    </section>

    <BasePanel title="Obserwowane kanały">
      <div class="narrow">
        <ChannelRow :owner="stream.owner" :stream />
        <ChannelRow :owner="plainUser" />
      </div>
    </BasePanel>

    <BasePanel title="Wiadomości">
      <ul class="narrow">
        <ChatMessageItem :message="{ author: createAuthor('kasia_w'), body: 'jest, wycisz i odcisz', createdAt }" />
        <ChatMessageItem
          :message="{ author: createAuthor('bartek99'), body: 'a'.repeat(60), createdAt, updatedAt: createdAt }"
        />
        <ChatMessageItem :message="{ author: createAuthor('maciek'), body: 'moja wiadomość', createdAt }" removable />
        <ChatMessageItem
          :message="{ author: createAuthor('zosia_noca'), body: 'cudza, gdy moderujesz', createdAt }"
          removable
          blockable
        />
      </ul>
    </BasePanel>

    <BaseEmptyState icon="lucide:users" title="Pusty stan" text="Mówi, czego tu brakuje i skąd się weźmie.">
      <BaseButton>Działanie</BaseButton>
    </BaseEmptyState>
  </div>
</template>

<script setup lang="ts">
useHead({ title: 'Komponenty' })

const plainUser = {
  id: 'plain',
  username: 'nazwa_uzytkownika_ktora_jest_naprawde_dluga',
  avatar_key: null,
  avatar_placeholder: null
}
const createAuthor = (username: string) => ({ ...plainUser, username })
const longTitle =
  'testuje czy dluzszy tytul sie zmiesci bo backend pozwala na 255 znakow a ja nie wiem jak to bedzie wygladac'

const createdAt = '2026-12-18T19:14:00.000Z'
const shared = {
  id: 'sample',
  title: 'Noc w lesie',
  description: '',
  owner: plainUser,
  followers: 12,
  startedAt: createdAt,
  thumbnail_key: null,
  thumbnail_placeholder: null
}
const stream: LiveStream = { ...shared, status: 'live', viewers: 1284 }
const recording: Recording = { ...shared, durationMs: 5_400_000 }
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
