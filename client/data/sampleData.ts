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
