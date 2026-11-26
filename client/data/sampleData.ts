import { Owner } from '../../models/owners'
import { Pet } from '../../models/pets'

export const sampleOwner: Owner = {
	id: 1,
	auth_id: 'sample-auth-id',
	name: 'Sam',
	email: 'sam@example.com',
	location: null,
	created_at: '',
}

export const samplePets: Pet[] = [
	{
		id: 1,
		owner_id: 1,
		name: 'Max',
		species: 'Dog',
		breed: 'Labrador',
		age: 4,
		size: 'large',
		bio: 'Loves fetch and belly rubs.',
		likes: '',
		dislikes: '',
		photo_url: '/images/sample-pet.webp',
		created_at: '',
		updated_at: null,
	},
]

export const sampleBrowsePets: Pet[] = [
  {
    id: 2,
    owner_id: 2,
    name: 'Luna',
    species: 'Dog',
    breed: 'Border Collie',
    age: 3,
    size: 'medium',
    bio: 'Endless energy, looking for a running buddy.',
    likes: 'Frisbee, long walks',
    dislikes: 'Baths',
    photo_url: '/images/sample-pet.webp',
    created_at: '',
    updated_at: null,
  },
  {
    id: 3,
    owner_id: 2,
    name: 'Biscuit',
    species: 'Cat',
    breed: 'Tabby',
    age: 2,
    size: 'small',
    bio: 'Professional napper.',
    likes: 'Sunny windows',
    dislikes: 'Loud noises',
    photo_url: '/images/sample-pet.webp',
    created_at: '',
    updated_at: null,
  },
  {
    id: 4,
    owner_id: 3,
    name: 'Pippa',
    species: 'Dog',
    breed: 'Corgi',
    age: 5,
    size: 'small',
    bio: 'Short legs, big personality.',
    likes: 'Treats, zoomies',
    dislikes: 'Stairs',
    photo_url: '/images/sample-pet.webp',
    created_at: '',
    updated_at: null,
  },
]
