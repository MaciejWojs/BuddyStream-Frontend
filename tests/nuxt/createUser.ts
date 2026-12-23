export function createUser(changes: Partial<User> = {}): User {
  return {
    id: 'viewer',
    username: 'widz',
    email: 'widz@example.com',
    avatar_key: null,
    avatar_placeholder: null,
    createdAt: '2026-12-01T12:00:00.000Z',
    updatedAt: '2026-12-01T12:00:00.000Z',
    ...changes
  }
}
