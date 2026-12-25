import {
  channels,
  createOwnStream,
  endedStream,
  following,
  mockUser,
  moderators,
  recordingMessages,
  recordings,
  streams
} from './data'

let followed = following.map(({ id }) => id)
let chosenModerators = [...moderators]

function search(query: string) {
  const matches = (...texts: string[]) =>
    texts.some(text => text.toLocaleLowerCase('pl').includes(query.trim().toLocaleLowerCase('pl')))
  return {
    channels: channels.filter(({ owner }) => matches(owner.username)),
    streams: streams.filter(stream => matches(stream.title, stream.owner.username)),
    recordings: recordings.filter(({ owner, title }) => matches(title, owner.username))
  }
}

function findChannel(username: string) {
  const channel = [...channels, { owner: mockUser, followers: 0 }].find(({ owner }) => owner.username === username)
  return (
    channel && {
      ...channel,
      stream: streams.find(stream => stream.owner.username === username) ?? null,
      recordings: recordings.filter(({ owner }) => owner.username === username)
    }
  )
}

function addModerator(username: string) {
  const user = channels.find(({ owner }) => owner.username === username)?.owner
  if (!user) throw Object.assign(new Error(), { status: 404, data: { code: 'role.assignment.user_not_found' } })
  if (chosenModerators.includes(user)) {
    throw Object.assign(new Error(), { status: 409, data: { code: 'role.assignment.already_exists' } })
  }
  chosenModerators = [...chosenModerators, user]
  return user
}

/** Answers with the sample data. What is missing comes back as null. */
export async function sampleApi(
  path: string,
  { method = 'GET', query, body }: { method?: string; query?: { q: string }; body?: { username: string } } = {}
) {
  const [, resource, id = '', action, item] = path.split('/')

  switch ([method, resource, id && ':id', action].filter(Boolean).join(' ')) {
    case 'GET streams':
      return streams.toSorted((a, b) => b.viewers - a.viewers)
    case 'GET streams :id':
      return (
        (id === SAMPLE_OWN_STREAM
          ? createOwnStream(mockUser)
          : [...streams, endedStream].find(stream => stream.id === id)) ?? null
      )
    case 'GET recordings':
      return recordings
    case 'GET recordings :id': {
      // Without an address the player shows a still picture.
      const recording = recordings.find(recording => recording.id === id)
      return recording ? { ...recording, messages: recordingMessages, playbackUrl: '' } : null
    }
    case 'GET channels :id':
      return findChannel(id) ?? null
    case 'GET search':
      return search(query!.q)
    case 'GET users :id following':
      return channels.filter(({ owner }) => followed.includes(owner.id))
    case 'POST users :id follow':
      followed = [...followed, id]
      return null
    case 'DELETE users :id follow':
      followed = followed.filter(userId => userId !== id)
      return null
    case 'GET users :id moderators':
      return chosenModerators
    case 'POST users :id moderators':
      return addModerator(body!.username)
    case 'DELETE users :id moderators':
      chosenModerators = chosenModerators.filter(user => user.id !== item)
      return null
    default:
      return {}
  }
}
