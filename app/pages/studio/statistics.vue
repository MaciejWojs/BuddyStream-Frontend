<template>
  <div class="page">
    <div class="heading">
      <h1>{{ $t('common.statistics') }}</h1>
      <StatusBadge v-if="status === 'live'" live />
      <span v-else-if="statistics && status === 'not_live'" class="muted">{{ $t('statistics.lastEnded') }}</span>
      <span v-else-if="statistics" class="muted">{{ $t(`statistics.${status}`) }}</span>
    </div>

    <template v-if="statistics">
      <dl>
        <div>
          <dt>{{ $t('statistics.viewers') }}</dt>
          <dd>{{ formatNumber(statistics.viewers) }}</dd>
        </div>
        <div>
          <dt>{{ $t('statistics.chatters') }}</dt>
          <dd>{{ formatNumber(statistics.chatters) }}</dd>
        </div>
        <div>
          <dt>{{ $t('statistics.perMinute') }}</dt>
          <dd>{{ formatNumber(Math.round(statistics.messagesPerMinute * 10) / 10) }}</dd>
        </div>
      </dl>

      <div class="panels">
        <BasePanel :title="$t('statistics.viewersHour')">
          <BaseChart :label="$t('statistics.viewersMinute')" type="line" :points="getHistory('viewers')" />
        </BasePanel>
        <BasePanel :title="$t('statistics.messagesHour')">
          <BaseChart :label="$t('statistics.messagesMinute')" :points="getHistory('messages')" />
        </BasePanel>
        <BasePanel :title="$t('statistics.top')">
          <ol v-if="statistics.topChatters.length">
            <li v-for="{ user, messages } in statistics.topChatters" :key="user.id">
              <UserLink :owner="user" :size="2.25" />
              <span>{{ formatMessages(messages) }}</span>
            </li>
          </ol>
          <p v-else class="muted">{{ $t('statistics.nobody') }}</p>
        </BasePanel>
        <BasePanel :title="$t('statistics.length')">
          <StreamMonthsChart :months />
        </BasePanel>
      </div>
    </template>

    <template v-else>
      <BaseEmptyState
        icon="lucide:chart-column"
        :title="$t('statistics.live')"
        :text="status === 'live' ? '' : $t(`statistics.${status}`)"
      />
      <BasePanel :title="$t('statistics.length')">
        <StreamMonthsChart :months />
      </BasePanel>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth', compactNav: true })
const { t } = useI18n()
useHead({ title: () => t('common.statistics') })

const { statistics, status } = useLiveStatistics()
const { months, load } = useStreamMonths()
// The stream that has just ended counts too, even if it ended while the connection was lost.
watch(status, now => {
  if (now === 'not_live') load()
})

function getHistory(what: 'viewers' | 'messages') {
  return statistics.value!.history.map(entry => ({
    name: new Date(entry.minute).toLocaleTimeString(getLanguage(), { hour: '2-digit', minute: '2-digit' }),
    value: entry[what]
  }))
}
</script>

<style scoped>
.page {
  display: grid;
  gap: 1.5rem;
}

.heading {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.muted,
dt {
  color: var(--color-text-muted);
}

dl {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.5rem;
  margin: 0;
}

dl > div {
  display: flex;
  flex-direction: column-reverse;
  justify-content: flex-end;
  padding: 1rem 1.5rem;
  border-radius: 1rem;
  background: var(--color-surface);
}

dt {
  font-size: 0.875rem;
}

dd {
  margin: 0;
  font: 700 2.25rem/1.17 var(--font-heading);
}

.panels {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem;
}

ol {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.75rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

li > span {
  flex: none;
  font-variant-numeric: tabular-nums;
}

@media (width < 60rem) {
  .panels {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (width < 48rem), (height < 30rem) {
  .page {
    gap: 1rem;
  }

  dl {
    gap: 0.5rem;
  }

  dl > div {
    padding: 0.75rem 0.5rem;
    overflow-wrap: anywhere;
  }

  dt {
    font-size: 0.8125rem;
    line-height: 1.3;
  }

  dd {
    font-size: min(1.5rem, 6.5vw);
  }

  .heading {
    flex-wrap: wrap;
  }
}

@media (width < 48rem) {
  li {
    flex-wrap: wrap;
  }

  li > :first-child {
    overflow-wrap: anywhere;
  }

  li :deep(a) {
    white-space: normal;
  }
}
</style>
