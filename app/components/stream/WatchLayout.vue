<template>
  <div class="watch" :class="{ wide: !$slots.chat }">
    <div class="content">
      <slot name="video" />
      <NuxtLink to="/" class="back" :aria-label="$t('common.home')" :title="$t('common.home')">
        <Icon name="lucide:chevron-left" size="1.5rem" aria-hidden="true" />
      </NuxtLink>
      <div v-if="item" class="details" :class="{ open }">
        <div class="row">
          <h1>{{ item.title }}</h1>
          <ViewerCount v-if="viewers !== undefined" class="beside-title" :count="viewers" />
          <BaseIconButton
            v-if="$slots.chat"
            class="more"
            icon="lucide:chevron-down"
            :label="$t('studio.descriptionField')"
            :aria-expanded="open"
            @click="open = !open"
          />
        </div>
        <div class="row">
          <UserLink :owner="item.owner" :size="3.5">
            <p class="followers">{{ formatFollowers(item.followers) }}</p>
            <ViewerCount v-if="viewers !== undefined" class="below-name" :count="viewers" />
          </UserLink>
          <div class="actions">
            <slot name="actions" />
            <FollowButton :owner="item.owner" class="follow" />
          </div>
        </div>
        <p class="description">
          <slot name="before-description" />
          {{ item.description }}
        </p>
      </div>
    </div>
    <slot name="chat" />
  </div>
</template>

<script setup lang="ts">
/** A video with its description, next to the chat if there is one. Fills the area beside the navigation. */
const { item } = defineProps<{ item?: StreamDetails | RecordingDetails | null }>()

const viewers = computed(() => (item && 'viewers' in item && item.status === 'live' ? item.viewers : undefined))
/** On a phone everything that is not needed all the time is hidden, to leave the space to the chat. */
const open = ref(false)
</script>

<style scoped>
.watch {
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr) 21.5rem;
  height: var(--page-height);
  /* Without the padding of the page. */
  margin: calc(-1 * var(--page-padding));
}

.wide {
  grid-template-columns: minmax(0, 1fr);
}

.content {
  position: relative;
  overflow-y: auto;
}

.back,
.more,
.below-name {
  display: none;
}

.details {
  display: grid;
  gap: 1.25rem;
  padding: 1.5rem 2rem 2rem;
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
}

h1 {
  overflow-wrap: anywhere;
}

.actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 0.75rem;
  color: var(--color-text-muted);
}

.followers {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
}

.description {
  max-width: 42rem;
  overflow-wrap: anywhere;
  white-space: pre-line;
}

@media (width < 60rem) {
  .watch {
    grid-template: auto 36rem / minmax(0, 1fr);
    height: auto;
  }

  .wide {
    grid-template-rows: auto;
  }

  .row {
    flex-wrap: wrap;
  }
}

@media (width < 48rem), (height < 30rem) {
  .watch {
    background: var(--color-surface);
  }

  .content {
    background: var(--color-background);
  }

  .back {
    position: absolute;
    top: calc(0.25rem + env(safe-area-inset-top));
    left: calc(0.25rem + env(safe-area-inset-left));
    display: grid;
    width: 2.75rem;
    height: 2.75rem;
    place-items: center;
    border-radius: 50%;
    background: rgb(0 0 0 / 50%);
    color: #fff;
  }

  .details {
    gap: 0.75rem;
    padding: 1rem;
  }

  .row {
    gap: 0.5rem 0.75rem;
  }

  h1 {
    font-size: 1.25rem;
  }
}

/* A narrow window stays upright here even when the keyboard leaves it lower than 30rem. */
@media (width < 48rem) and (height >= 30rem), (width < 32rem) {
  .content {
    padding-top: env(safe-area-inset-top);
    background: linear-gradient(#000 0 0) top / 100% env(safe-area-inset-top) no-repeat var(--color-background);
  }

  .watch:not(.wide) {
    /* The details give way to the chat, and scroll if they have to. */
    grid-template-rows: auto minmax(10rem, 1fr);
    height: var(--page-height);
    padding-bottom: env(safe-area-inset-bottom);

    .content {
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    .content > :deep(:first-child) {
      flex: none;
    }

    .details {
      gap: 0.25rem;
      overflow-y: auto;
      padding: 0.25rem 0.5rem 0.75rem 1rem;
    }

    .row {
      flex-wrap: nowrap;
    }

    .row + .row {
      flex-wrap: wrap;
      padding-right: 0.5rem;
    }

    .row > .user {
      flex: 1 0 8rem;
    }

    .user :deep(.avatar) {
      width: 2.5rem;
      height: 2.5rem;
      font-size: 1rem;
    }

    .more,
    .below-name {
      display: grid;
    }

    .open .more {
      rotate: 180deg;
    }

    .beside-title,
    .below-name :deep(svg),
    .follow :deep(svg),
    .followers:has(+ .below-name) {
      display: none;
    }

    .actions {
      display: contents;
    }

    .actions > :deep(:not(.follow)) {
      order: 1;
    }

    .details:not(.open) {
      h1 {
        display: -webkit-box;
        overflow: hidden;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
      }

      .description,
      .actions > :deep(:not(.follow)) {
        display: none;
      }
    }
  }
}

/* With the keyboard open. */
@media (width < 32rem) and (height < 32rem) {
  .watch:not(.wide) .details {
    display: none;
  }
}

/* A phone on its side. */
@media (width >= 32rem) and (height < 30rem) {
  .watch {
    grid-template: minmax(0, 1fr) / minmax(0, 1fr) 18rem;
    height: var(--page-height);
    padding-right: env(safe-area-inset-right);
  }

  .wide {
    grid-template-columns: minmax(0, 1fr);
  }

  .content {
    padding-left: env(safe-area-inset-left);
  }

  .content > :deep(:first-child) {
    max-height: 100dvh;
  }

  .watch > :deep(.chat) {
    padding-bottom: env(safe-area-inset-bottom);
    border-top: 0;
    border-left: 1px solid var(--color-line);
  }
}
</style>
