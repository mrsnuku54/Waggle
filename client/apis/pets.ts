import request from 'superagent'
import { Pet, PetData } from '../../models/pets'

const rootUrl = '/api/v1'

export async function addPet(pet: PetData): Promise<Pet> {
	const res = await request.post(`${rootUrl}/pets`).send(pet)
	return res.body
}
