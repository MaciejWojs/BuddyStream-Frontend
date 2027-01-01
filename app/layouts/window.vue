<template>
  <main>
    <slot />
  </main>
</template>

<style scoped>
/** One thing that fills a small window of its own. */
main {
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
  height: 100dvh;
}
</style>
