import { vi } from 'vitest'

export class FakeEventSource extends EventTarget {
  static readonly CLOSED = 2
  static all: FakeEventSource[] = []

  readyState = 1
  onopen?: () => void
  onerror?: () => void

  constructor(readonly url: string) {
    super()
    FakeEventSource.all.push(this)
  }

  close() {
    this.readyState = FakeEventSource.CLOSED
  }

  send(name: string, data: string) {
    this.dispatchEvent(new MessageEvent(name, { data }))
  }

  /** The browser has given up. */
  fail() {
    this.onopen?.()
    this.close()
    this.onerror?.()
  }
}

/** One tab at a time holds a lock, and the others wait in line. */
class FakeLocks {
  private last: Promise<unknown> = Promise.resolve()

  request(_name: string, { signal }: { signal: AbortSignal }, run: () => Promise<void>) {
    const turn = this.last.then(() => (signal.aborted ? undefined : run()))
    this.last = turn
    return turn
  }
}

export function stubServerEvents() {
  FakeEventSource.all = []
  vi.stubGlobal('EventSource', FakeEventSource)
  Object.defineProperty(navigator, 'locks', { value: new FakeLocks(), configurable: true })
}
