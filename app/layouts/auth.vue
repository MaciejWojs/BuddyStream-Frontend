<template>
  <div class="auth">
    <img src="~/assets/images/campfire.svg" alt="" width="1280" height="720" fetchpriority="high" />
    <main>
      <div class="content">
        <AppLogo />
        <slot />
        <LanguageSelect class="language" />
      </div>
    </main>
  </div>
</template>

<style scoped>
.language {
  margin-top: 1.5rem;
}

.auth {
  display: grid;
  grid-template-columns: minmax(0, 760fr) minmax(30rem, 680fr);
  min-height: 100vh;
}

img {
  position: sticky;
  top: 0;
  width: 100%;
  height: 100vh;
  object-fit: cover;
}

main {
  display: grid;
  padding: 2rem;
  place-items: center;
}

.content {
  width: 100%;
  max-width: 26rem;
}

.content :deep(h1) {
  margin: 1.5rem 0;
  font-size: 2.25rem;
}
</style>
