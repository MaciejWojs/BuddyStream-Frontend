<template>
  <h1>{{ user ? `Cześć, ${user.username}` : 'BuddyStream' }}</h1>
</template>

<script setup lang="ts">
const { user } = storeToRefs(useUserStore())
</script>
