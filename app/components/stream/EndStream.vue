<template>
  <BaseConfirm
    :title="$t('endStream.ask')"
    :action="$t('endStream.interrupt')"
    :confirm="end"
    :messages="{ 'stream.status.not_live': $t('endStream.over') }"
    variant="danger"
    icon="lucide:square"
  >
    {{ $t('endStream.text') }}
  </BaseConfirm>
</template>

<script setup lang="ts">
/** For administrators. */
defineProps<{ end: () => Promise<unknown> }>()
</script>
