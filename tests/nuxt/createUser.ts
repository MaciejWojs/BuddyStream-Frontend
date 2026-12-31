export function createUser(changes: Partial<User> = {}): User {
  return {
    id: 'viewer',
    username: 'widz',
    email: 'widz@example.com',
    avatar_key: null,
    avatar_placeholder: null,
    settings: { chatLarge: false, chatTimes: true, language: null, notifiesStreams: true },
    ...changes
  }
}
