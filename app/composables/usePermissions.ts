/** What the signed-in user may do on the whole platform, from `/users/me/permissions`. */
export function usePermissions() {
  const { read } = useSessionApi()
  const { isLoggedIn } = storeToRefs(useUserStore())
  const nothing = (): string[] => []
  const load = async () => (isLoggedIn.value ? read('/users/me/permissions', permissionsSchema) : nothing())
  const { data } = useAsyncData('permissions', load, {
    default: nothing,
    // Only a few people have any, so the page does not wait.
    server: false
  })
  return { can: (code: string) => data.value.includes(code) }
}
