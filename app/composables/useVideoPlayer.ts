import type { MediaPlayer } from 'amazon-ivs-player'
import wasmWorker from 'amazon-ivs-player/dist/assets/amazon-ivs-wasmworker.min.js?url'
import wasmBinary from 'amazon-ivs-player/dist/assets/amazon-ivs-wasmworker.min.wasm?url'

const RETRY_MS = 3000

/**
 * Plays a live stream or a recording from Amazon IVS in the given `<video>`. Only their own player has the low
 * latency.
 */
export function useVideoPlayer(
  video: Readonly<Ref<HTMLVideoElement | null>>,
  url: () => string | null | undefined,
  live: boolean,
  /** Whether the user has to choose something first. */
  waits: () => boolean = () => false
) {
  const player = shallowRef<MediaPlayer>()
  const failure = ref('')

  function load() {
    if (!url()) return
    player.value?.load(url()!)
    if (!waits()) player.value?.play()
  }

  /** Loads a live stream again every time, because after a pause the player would stay behind the broadcast. */
  function play() {
    if (live) return load()
    // After the end it starts from the beginning.
    if (video.value?.ended) player.value?.seekTo(0)
    player.value?.play()
  }

  // The broadcaster may lose the connection and come back, and the player does not try again by itself.
  const { start: retry } = useTimeoutFn(load, RETRY_MS, { immediate: false })

  onMounted(async () => {
    if (!video.value) return
    const { create, isPlayerSupported, PlayerEventType, PlayerState } = await import('amazon-ivs-player')
    // The page may be gone by now.
    if (!video.value) return
    if (!isPlayerSupported) {
      failure.value = translate('player.unsupported')
      return
    }

    player.value = create({
      wasmWorker: new URL(wasmWorker, location.href).href,
      wasmBinary: new URL(wasmBinary, location.href).href
    })
    player.value.attachHTMLVideoElement(video.value)
    if (live) {
      player.value.setRebufferToLive(true)
      player.value.addEventListener(PlayerState.ENDED, () => retry())
    }
    player.value.addEventListener(PlayerEventType.ERROR, () => {
      if (live) retry()
      else failure.value = translate('player.failed')
    })
    load()
  })
  onBeforeUnmount(() => player.value?.delete())

  return { player, play, failure }
}
