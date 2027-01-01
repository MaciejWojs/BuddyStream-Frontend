import { io } from 'socket.io-client'

/** Counts a guest among the viewers. Signed-in users are counted through the chat. */
export function useGuestViewer(streamId: string) {
  if (useUserStore().isLoggedIn) return

  const socket = io(new URL('/guests', useRuntimeConfig().public.apiBase).href, {
    autoConnect: false,
    transports: ['websocket'],
    auth: { streamId }
  })
  onMounted(() => socket.connect())
  onBeforeUnmount(() => socket.disconnect())
}
