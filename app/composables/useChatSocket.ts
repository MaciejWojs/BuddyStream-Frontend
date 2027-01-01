import { io, type Socket } from 'socket.io-client'

/** The connection of a signed-in user to the chat, for as long as the component is mounted. Renews the session. */
export function useChatSocket(streamId: string, { onLost, onFailed }: { onLost: () => void; onFailed: () => void }) {
  const { isLoggedIn } = storeToRefs(useUserStore())
  const refresh = useRefresh()

  const socket: Socket = io(new URL(useRuntimeConfig().public.apiBase).origin, {
    autoConnect: false,
    transports: ['websocket'],
    withCredentials: true
  })

  /** Throws a `ChatError` when the backend refuses. Without an ack there would be no answer to an invalid payload. */
  async function ask<Name extends keyof ChatCommands>(name: Name, data: ChatCommands[Name]): Promise<ChatAnswer<Name>> {
    const result = await socket.timeout(5000).emitWithAck(name, { streamId, ...data })
    if ('code' in result) throw result
    return parseResponse(chatAnswers[name], result) as ChatAnswer<Name>
  }

  function listen<Name extends keyof typeof chatEvents>(name: Name, listener: (data: ChatEvent<Name>) => void) {
    socket.on(name as string, (data: unknown) => listener(parseResponse(chatEvents[name], data) as ChatEvent<Name>))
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

  onMounted(() => {
    if (isLoggedIn.value) socket.connect()
  })
  onBeforeUnmount(() => socket.disconnect())

  return { socket, ask, listen }
}
