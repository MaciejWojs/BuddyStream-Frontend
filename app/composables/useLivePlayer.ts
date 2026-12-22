import type { MediaPlayer } from 'amazon-ivs-player'
import wasmWorker from 'amazon-ivs-player/dist/assets/amazon-ivs-wasmworker.min.js?url'
import wasmBinary from 'amazon-ivs-player/dist/assets/amazon-ivs-wasmworker.min.wasm?url'

const RETRY_MS = 3000

/** Plays a live stream from Amazon IVS in the given `<video>`. Only their own player has the low latency. */
export function useLivePlayer(video: Readonly<Ref<HTMLVideoElement | null>>, url: () => string | null | undefined) {
  const player = shallowRef<MediaPlayer>()
  const supported = ref(true)

  /** Loads the stream again every time, because after a pause the player would stay behind the broadcast. */
  function play() {
    if (!url()) return
    player.value?.load(url()!)
    player.value?.play()
  }

  // The broadcaster may lose the connection and come back, and the player does not try again by itself.
  const { start: retry } = useTimeoutFn(play, RETRY_MS, { immediate: false })

  onMounted(async () => {
    if (!video.value) return
    const { create, isPlayerSupported, PlayerEventType, PlayerState } = await import('amazon-ivs-player')
    // The page may be gone by now.
    if (!video.value) return
    supported.value = isPlayerSupported
    if (!isPlayerSupported) return

    player.value = create({
      wasmWorker: new URL(wasmWorker, location.href).href,
      wasmBinary: new URL(wasmBinary, location.href).href
    })
    player.value.attachHTMLVideoElement(video.value)
    player.value.setRebufferToLive(true)
    player.value.addEventListener(PlayerState.ENDED, () => retry())
    player.value.addEventListener(PlayerEventType.ERROR, () => retry())
    play()
  })
  onBeforeUnmount(() => player.value?.delete())

  return { player, play, supported }
}
