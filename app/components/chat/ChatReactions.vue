<template>
  <!-- Nobody else sees them, the backend has only likes and dislikes. -->
  <div role="group" :aria-label="$t('chat.reactions')">
    <BaseIconButton
      v-for="reaction in reactions"
      :key="reaction.icon"
      :icon="reaction.icon"
      :label="$t(reaction.label)"
      :style="{ color: reaction.color }"
      @click="send(reaction)"
    />
    <Icon
      v-for="{ id, icon, color, left } in flying"
      :key="id"
      class="flying"
      :name="icon"
      size="1.5rem"
      :style="{ color, left }"
      aria-hidden="true"
    />
  </div>
</template>

<script setup lang="ts">
const reactions = [
  { icon: 'lucide:heart', label: 'chat.heart', color: 'var(--color-error-text)', left: '1.5rem' },
  { icon: 'lucide:flame', label: 'chat.fire', color: 'var(--color-live-text)', left: '4.25rem' },
  { icon: 'lucide:smile', label: 'chat.smile', color: 'var(--color-brand-text)', left: '7rem' }
]

const flying = ref<((typeof reactions)[number] & { id: number })[]>([])
let lastId = 0

function send(reaction: (typeof reactions)[number]) {
  flying.value.push({ ...reaction, id: ++lastId })
  setTimeout(() => flying.value.shift(), 1200)
}
</script>

<style scoped>
div {
  position: relative;
  margin: -0.5rem 0 0.5rem;
}

@media (width < 48rem), (height < 30rem) {
  div {
    margin: 0 0 0.25rem;
  }
}

.flying {
  position: absolute;
  bottom: 2rem;
  animation: fly 1.2s ease-out forwards;
  pointer-events: none;
}

@keyframes fly {
  to {
    opacity: 0;
    transform: translateY(-8rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .flying {
    animation-name: fade;
  }

  @keyframes fade {
    to {
      opacity: 0;
    }
  }
}
</style>
