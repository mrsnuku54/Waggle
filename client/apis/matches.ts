import { Pet } from '../../models/pets'
import { supabase } from '../../supabase'

interface MatchRow {
  id: number
  pet_one_id: number
  pet_two_id: number
  created_at: string | null
}

export interface MatchedPet {
  id: number
  created_at: string | null
  pet: Pet
}

const petColumns =
  'id, owner_id, name, species, breed, age, size, bio, likes, dislikes, photo_url, created_at, updated_at'

export async function getMyMatches(myPetIds: number[]): Promise<MatchedPet[]> {
  if (myPetIds.length === 0) return []

  const [petOneMatches, petTwoMatches] = await Promise.all([
    supabase
      .from('matches')
      .select('id, pet_one_id, pet_two_id, created_at')
      .in('pet_one_id', myPetIds),
    supabase
      .from('matches')
      .select('id, pet_one_id, pet_two_id, created_at')
      .in('pet_two_id', myPetIds),
  ])

  if (petOneMatches.error) throw petOneMatches.error
  if (petTwoMatches.error) throw petTwoMatches.error

  const matches = new Map<number, MatchRow>()
  for (const match of [...petOneMatches.data, ...petTwoMatches.data]) {
    matches.set(match.id, match)
  }

  const ownPetIdSet = new Set(myPetIds)
  const rows = [...matches.values()].sort(
    (first, second) =>
      (second.created_at ? Date.parse(second.created_at) : 0) -
      (first.created_at ? Date.parse(first.created_at) : 0),
  )
  const otherPetIds = [...new Set(
    rows.flatMap((match) => [match.pet_one_id, match.pet_two_id])
      .filter((petId) => !ownPetIdSet.has(petId)),
  )]

  if (otherPetIds.length === 0) return []

  const { data: pets, error: petsError } = await supabase
    .from('pets')
    .select(petColumns)
    .in('id', otherPetIds)

  if (petsError) throw petsError

  const petsById = new Map(pets.map((pet) => [pet.id, pet]))

  return rows.map((match) => {
    const otherPetId = ownPetIdSet.has(match.pet_one_id)
      ? match.pet_two_id
      : match.pet_one_id
    const pet = petsById.get(otherPetId)

    if (!pet) {
      throw new Error(`Could not load pet ${otherPetId} for match ${match.id}.`)
    }

    return { id: match.id, created_at: match.created_at, pet }
  })
}
