<template>
  <div class="page">
    <div class="heading">
      <h1>Statystyki</h1>
      <StatusBadge v-if="status === 'live'" live />
      <span v-else-if="statistics && status === 'not_live'" class="muted">Ostatnia transmisja się skończyła.</span>
      <span v-else-if="statistics" class="muted">{{ notices[status] }}</span>
    </div>

    <template v-if="statistics">
      <dl>
        <div>
          <dt>widzów teraz</dt>
          <dd>{{ formatNumber(statistics.viewers) }}</dd>
        </div>
        <div>
          <dt>osób pisało na czacie</dt>
          <dd>{{ formatNumber(statistics.chatters) }}</dd>
        </div>
        <div>
          <dt>wiadomości na minutę średnio</dt>
          <dd>{{ formatNumber(Math.round(statistics.messagesPerMinute * 10) / 10) }}</dd>
        </div>
      </dl>

      <div class="panels">
        <BasePanel title="Widzowie w ostatniej godzinie">
          <BaseChart label="Widzowie w każdej minucie" type="line" :points="getHistory('viewers')" />
        </BasePanel>
        <BasePanel title="Wiadomości w ostatniej godzinie">
          <BaseChart label="Wiadomości w każdej minucie" :points="getHistory('messages')" />
        </BasePanel>
        <BasePanel title="Najaktywniejsi na czacie">
          <ol v-if="statistics.topChatters.length">
            <li v-for="{ user, messages } in statistics.topChatters" :key="user.id">
              <UserLink :owner="user" :size="2.25" />
              <span>{{ formatMessages(messages) }}</span>
            </li>
          </ol>
          <p v-else class="muted">Nikt jeszcze nic nie napisał.</p>
        </BasePanel>
        <BasePanel title="Średnia długość transmisji">
          <StreamMonthsChart :months />
        </BasePanel>
      </div>
    </template>

    <template v-else>
      <BaseEmptyState icon="lucide:chart-column" title="Statystyki na żywo" :text="notices[status]" />
      <BasePanel title="Średnia długość transmisji">
        <StreamMonthsChart :months />
      </BasePanel>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'auth', compactNav: true })
useHead({ title: 'Statystyki' })

const { statistics, status } = useLiveStatistics()
const { data: months, refresh } = await useAsyncData('stream-months', useStreamMonths(), {
  server: false,
  default: () => []
})
// The stream that has just ended counts too.
watch(status, (now, before) => {
  if (before === 'live' && now === 'not_live') refresh()
})

const notices = {
  connecting: 'Łączymy ze statystykami…',
  live: '',
  not_live: 'Pojawią się tu same, gdy zaczniesz nadawać.'
}

function getHistory(what: 'viewers' | 'messages') {
  return statistics.value!.history.map(entry => ({
    name: new Date(entry.minute).toLocaleTimeString('pl', { hour: '2-digit', minute: '2-digit' }),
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
</style>
