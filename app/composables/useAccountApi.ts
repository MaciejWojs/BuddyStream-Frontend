/** Changes of the signed-in user. Each answers with the user after the change. */
export function useAccountApi() {
  const { read } = useSessionApi()

  return {
    changeUsername: (username: string) =>
      read('/users/me/username', userSchema, { method: 'PATCH', body: { username } }),
    changeEmail: (email: string) => read('/users/me/email', userSchema, { method: 'PATCH', body: { email } }),
    changeAvatar: (image: File) => read('/users/me/avatar', userSchema, { method: 'PUT', body: createImageForm(image) })
  }
}
