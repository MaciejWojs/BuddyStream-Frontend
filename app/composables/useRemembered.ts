/** What this tab showed last to the signed-in user, also after a reload. Something to look at until new data comes. */
export function useRemembered<T>(name: string) {
  return useSessionStorage<T | null>(`${name}:${useUserStore().user!.id}`, null, {
    initOnMounted: true,
    serializer: { read: JSON.parse, write: JSON.stringify },
    shallow: true
  })
}
