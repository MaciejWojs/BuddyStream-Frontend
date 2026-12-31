/** Alerts that OBS shows on the picture of the signed-in user's stream. */
export function useAlertsApi() {
  const { read, send } = useSessionApi()
  const { $i18n } = useNuxtApp()

  return {
    /** One for each kind. The backend translates the default messages. */
    getAll: () => read('/users/me/alerts', alertsSchema, { query: { lang: $i18n.locale.value } }),
    change: (kind: AlertKind, body: { enabled: boolean; message: string; volume: number }) =>
      send(`/users/me/alerts/${kind}`, { method: 'PUT', body }),
    /** A GIF stays animated. Use it with `useImageUpload`. */
    changeImage: (kind: AlertKind, image: File) =>
      send(`/users/me/alerts/${kind}/image`, { method: 'PUT', body: createImageForm(image) }),
    removeImage: (kind: AlertKind) => send(`/users/me/alerts/${kind}/image`, { method: 'DELETE' }),
    /** WAV, MP3 or FLAC up to 30 seconds. */
    changeSound: (kind: AlertKind, sound: File) => {
      const body = new FormData()
      body.append('sound', sound)
      return read(`/users/me/alerts/${kind}/sound`, alertSoundSchema, { method: 'PUT', body })
    },
    removeSound: (kind: AlertKind) => send(`/users/me/alerts/${kind}/sound`, { method: 'DELETE' }),
    /** Shows an alert about the user themselves, also when this kind is turned off. */
    test: (kind: AlertKind) => send(`/users/me/alerts/${kind}/test`, { method: 'POST' }),
    getQueue: () => read('/users/me/alerts/queue', alertQueueSchema),
    /** Leaves the alert that is being shown. */
    clearQueue: () => send('/users/me/alerts/queue', { method: 'DELETE' }),
    /** Skips the alert when it is being shown. */
    removeQueued: (id: string) => send(`/users/me/alerts/queue/${id}`, { method: 'DELETE' })
  }
}
