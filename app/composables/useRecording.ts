import { recordingMessages, recordings } from '~/mocks/data'

/** `GET /recordings/:recordingId` with the chat. MOCK, the backend has no such endpoint yet. */
export function useRecording() {
  return async (id: string) => {
    const recording = recordings.find(recording => recording.id === id)
    return recording ? { ...recording, messages: recordingMessages } : null
  }
}
