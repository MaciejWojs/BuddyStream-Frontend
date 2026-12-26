<template>
  <BaseConfirm
    title="Zakończyć transmisję?"
    :action="own ? 'Zakończ transmisję' : 'Przerwij transmisję'"
    :confirm="end"
    :messages="{ 'stream.status.not_live': 'Ta transmisja już się skończyła.' }"
    variant="danger"
    icon="lucide:square"
  >
    <template v-if="own">
      Widzowie od razu zobaczą jej koniec. Zatrzymaj też nadawanie w programie, bo inaczej połączy się on ponownie.
    </template>
    <template v-else>
      Program nadawcy zostanie rozłączony, a jego klucz przestanie działać. Nadawca może wziąć nowy klucz i zacząć od
      nowa. Żeby temu zapobiec, zablokuj konto.
    </template>
  </BaseConfirm>
</template>

<script setup lang="ts">
defineProps<{
  /** Whether it is the stream of the signed-in user. */
  own?: boolean
  end: () => Promise<unknown>
}>()
</script>
