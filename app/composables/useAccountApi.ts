/** Changes of the signed-in user. Each answers with the user after the change, except for the avatar. */
export function useAccountApi() {
  const { read, send } = useSessionApi()

  return {
    changeUsername: (username: string) =>
      read('/users/me/username', userSchema, { method: 'PATCH', body: { username } }),
    changeEmail: (email: string) => read('/users/me/email', userSchema, { method: 'PATCH', body: { email } }),
    /** Use it with `useImageUpload`. */
    changeAvatar: (image: File) => send('/users/me/avatar', { method: 'PUT', body: createImageForm(image) })
  }
}
