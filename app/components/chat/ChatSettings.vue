<template>
  <BaseIconButton icon="lucide:sliders-horizontal" :label="$t('chat.look')" popovertarget="chat-settings" />
  <div id="chat-settings" popover>
    <label v-for="(label, name) in { chatTimes: $t('chat.times'), chatLarge: $t('chat.large') }" :key="name">
      <input type="checkbox" :checked="settings[name]" @change="toggle(name, $event)" /> {{ label }}
    </label>
  </div>
</template>

<script setup lang="ts">
/** How the chat looks to this person. */
const { change } = useSettingsStore()
const { settings } = storeToRefs(useSettingsStore())
const { show } = useSnackbar()
const { t } = useI18n()

async function toggle(name: 'chatTimes' | 'chatLarge', { target }: Event) {
  try {
    await change(name, (target as HTMLInputElement).checked)
  } catch {
    show(t('common.notSaved'))
  }
}
</script>

<style scoped>
[popover] {
  inset: 8.5rem 1rem auto auto;
  padding: 1rem;
  border: 1px solid var(--color-line);
  border-radius: var(--radius);
  background: var(--color-surface);
  color: var(--color-text);
}

[popover] label {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  min-height: 2.25rem;
  cursor: pointer;
}

[popover] input {
  width: 1.125rem;
  height: 1.125rem;
  margin: 0;
  accent-color: var(--color-brand);
}

@media (width < 60rem), (height < 30rem) {
  [popover] {
    inset: auto 1rem calc(1rem + env(safe-area-inset-bottom)) auto;
  }
}

@media (hover: none) {
  [popover] label {
    min-height: 2.75rem;
  }
}
</style>
