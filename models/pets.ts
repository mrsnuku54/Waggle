export interface PetData {
  name: string
  species: string
  breed: string
  age: number | null
  size: string
  bio: string
  likes: string
  dislikes: string
  photo_url: string
}

export interface Pet
  extends Omit<PetData, 'species' | 'breed' | 'size' | 'bio' | 'likes' | 'dislikes'> {
  id: number
  owner_id: number
  species: string | null
  breed: string | null
  size: string | null
  bio: string | null
  likes: string | null
  dislikes: string | null
  created_at: string | null
  updated_at: string | null
}
