export interface PetData {
    name: string
    species: string
    breed: string
    age: number| null
    size: string
    bio: string
    likes: string
    dislikes: string
    photo_url: string
}

export interface Pet extends PetData {
    id: number
    owner_id: number
    created_at: string
    updated_at: string | null
}
