export interface Owner {
  id: number
  auth_id: string
  name: string
  email: string
  location: string | null
  created_at: string
}

export interface SignUpData {
  name: string
  email: string
  password: string
}

export interface LoginData {
  email: string
  password: string
}