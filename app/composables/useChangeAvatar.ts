/** `PUT /users/me/avatar` */
export function useChangeAvatar() {
  const api = useSessionApi()
  return (image: File) => {
    const body = new FormData()
    body.append('image', image)
    return api<User>('/users/me/avatar', { method: 'PUT', body })
  }
}
