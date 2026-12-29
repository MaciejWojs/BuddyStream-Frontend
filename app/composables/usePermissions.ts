/** What the signed-in user may do on the whole platform, from `/users/me/permissions`. */
export function usePermissions() {
  const { read } = useSessionApi()
  const load = () => read('/users/me/permissions', permissionsSchema)
  const { data } = useAsyncData('permissions', load, {
    default: () => [] as string[],
    // Only a few people have any, so the page does not wait.
    server: false
  })
  return { can: (code: string) => data.value.includes(code) }
}
