/** Alerts that OBS shows on the picture of the signed-in user's stream. */
export function useAlertsApi() {
  const { send } = useSessionApi()

  return {
    /** Shows an alert about the user themselves. */
    test: (kind: AlertKind) => send(`/users/me/alerts/${kind}/test`, { method: 'POST' })
  }
}
