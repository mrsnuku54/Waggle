import request from 'superagent'
import { supabase } from '../../supabase'
import { Pet, PetData } from '../../models/pets'

const rootURL = new URL(`/api/v1`, document.baseURI)

export async function addPet(pet: PetData) {
  const response = await request.post(`${rootURL}/pets`).send(pet)
  return response.body.pet as Pet
}

export async function updatePet(id: number, pet: PetData) {
  await request.patch(`${rootURL}/pets/${id}`).send(pet)
}
