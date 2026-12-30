/** Alerts that OBS shows on the picture of the signed-in user's stream. */
export function useAlertsApi() {
  const { read, send } = useSessionApi()

  return {
    /** One for each kind. */
    getAll: () => read('/users/me/alerts', alertsSchema),
    change: (kind: AlertKind, body: { enabled: boolean; message: string }) =>
      send(`/users/me/alerts/${kind}`, { method: 'PUT', body }),
    /** Shows an alert about the user themselves, also when this kind is turned off. */
    test: (kind: AlertKind) => send(`/users/me/alerts/${kind}/test`, { method: 'POST' })
  }
}
