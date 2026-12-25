import { io, type Socket } from 'socket.io-client'

type ClientEvents = Record<string, (data: object, ack: (result: object) => void) => void>

/** The connection to the chat, open for as long as the component is mounted. Renews the session when it expires. */
export function useChatSocket(streamId: string, { onLost, onFailed }: { onLost: () => void; onFailed: () => void }) {
  const refresh = useRefresh()

  const socket: Socket<ChatServerEvents, ClientEvents> = io(new URL(useRuntimeConfig().public.apiBase).origin, {
    autoConnect: false,
    transports: ['websocket'],
    withCredentials: true
  })

  /** Throws a `ChatError` when the backend refuses. Without an ack there would be no answer to an invalid payload. */
  async function ask<Name extends keyof ChatCommands>(name: Name, data: ChatCommands[Name][0]) {
    const result = await socket.timeout(5000).emitWithAck(name as string, { streamId, ...data })
    if ('code' in result) throw result
    return result as ChatCommands[Name][1]
  }

  // The backend disconnects the socket when the access token expires, and then refuses the old token.
  socket.on('disconnect', reason => {
    if (reason === 'io client disconnect') return
    onLost()
    if (reason === 'io server disconnect') socket.connect()
  })
  socket.on('connect_error', async () => {
    // Otherwise it is the network, and the socket tries again by itself.
    if (socket.active) return
    try {
      await refresh()
      socket.connect()
    } catch {
      onFailed()
    }
  })

  onMounted(() => socket.connect())
  onBeforeUnmount(() => socket.disconnect())

  return { socket, ask }
}
