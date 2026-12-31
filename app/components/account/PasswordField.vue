<template>
  <BaseField
    v-bind="props"
    :type="visible ? 'text' : 'password'"
    class="password"
    spellcheck="false"
    autocapitalize="none"
  >
    <template #action>
      <button
        type="button"
        class="toggle"
        :aria-label="$t('auth.showPassword')"
        :title="$t('auth.showPassword')"
        :aria-pressed="visible"
        @click="visible = !visible"
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          <path v-if="visible" d="M4 4l16 16" />
        </svg>
      </button>
    </template>
  </BaseField>
</template>

<script setup lang="ts">
const props = defineProps<{ name: string; label: string; hint?: string }>()
const visible = ref(false)
</script>

<style scoped>
:deep(input.password) {
  padding-right: 3.25rem;
}

.toggle {
  position: absolute;
  inset: 0.125rem 0.125rem 0.125rem auto;
  display: grid;
  width: 2.75rem;
  place-items: center;
  border: 0;
  border-radius: 0.625rem;
  background: none;
  color: var(--color-text-muted);
  cursor: pointer;
}

.toggle:hover {
  color: var(--color-text);
}
</style>
