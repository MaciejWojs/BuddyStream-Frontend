<template>
  <BaseConfirm
    :title="$t('endStream.ask')"
    :action="own ? $t('endStream.end') : $t('endStream.interrupt')"
    :confirm="end"
    :messages="{ 'stream.status.not_live': $t('endStream.over') }"
    variant="danger"
    icon="lucide:square"
  >
    <template v-if="own">
      {{ $t('endStream.ownText') }}
    </template>
    <template v-else>
      {{ $t('endStream.otherText') }}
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
