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

/* No picture on a phone: the form starts at the top, so the keyboard covers as little of it as possible. */
@media (width < 48rem), (height < 30rem) {
  .auth {
    grid-template-columns: minmax(0, 1fr);
    min-height: 100dvh;
  }

  img {
    display: none;
  }

  main {
    place-items: start center;
    padding: max(1rem, env(safe-area-inset-top)) max(1rem, env(safe-area-inset-right))
      max(1rem, env(safe-area-inset-bottom)) max(1rem, env(safe-area-inset-left));
  }

  .content :deep(h1) {
    margin: 1rem 0;
    font-size: 1.75rem;
  }
}
</style>
