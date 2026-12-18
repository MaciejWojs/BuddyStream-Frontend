export interface StreamThumbnail {
  thumbnail_key: string
  thumbnail_placeholder: string
}

/** `PUT /streams/:streamId/thumbnail` */
export function useChangeStreamThumbnail() {
  const api = useSessionApi()
  return (streamId: string, image: File) => {
    const body = new FormData()
    body.append('image', image)
    return api<StreamThumbnail>(`/streams/${streamId}/thumbnail`, { method: 'PUT', body })
  }
}
