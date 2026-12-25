export interface User {
  id: string
  username: string
  email: string
  avatar_key: string | null
  avatar_placeholder: string | null
  createdAt: string
  updatedAt: string | null
}

export interface UserSummary {
  id: string
  username: string
  avatar_key: string | null
  avatar_placeholder: string | null
}
