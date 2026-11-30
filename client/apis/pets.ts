import { supabase } from '../../supabase'
import { Pet, PetData } from '../../models/pets'
import { getMyOwner } from './owners'

const petColumns =
  'id, owner_id, name, species, breed, age, size, bio, likes, dislikes, photo_url, created_at, updated_at'
const petPhotosBucket = 'pet-photos'

async function uploadPetPhoto(photo: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(photo.type)) {
    throw new Error('Choose a JPEG, PNG, or WebP image.')
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError) throw authError
  if (!user) throw new Error('You must be signed in to upload a pet photo.')

  const path = `${user.id}/${crypto.randomUUID()}`
  const { error: uploadError } = await supabase.storage
    .from(petPhotosBucket)
    .upload(path, photo, { contentType: photo.type })

  if (uploadError) throw uploadError

  return supabase.storage.from(petPhotosBucket).getPublicUrl(path).data.publicUrl
}

export async function getMyPets(ownerId: number): Promise<Pet[]> {
  const { data, error } = await supabase
    .from('pets')
    .select(petColumns)
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: true })

  if (error) throw error

  return data
}

export async function getPet(id: number, ownerId: number): Promise<Pet | null> {
  const { data, error } = await supabase
    .from('pets')
    .select(petColumns)
    .eq('id', id)
    .eq('owner_id', ownerId)
    .maybeSingle()

  if (error) throw error

  return data
}

export async function getBrowsePets(ownerId: number, swiperPetId: number): Promise<Pet[]> {
  const { data: swipes, error: swipesError } = await supabase
    .from('swipes')
    .select('swiped_pet_id')
    .eq('swiper_pet_id', swiperPetId)

  if (swipesError) throw swipesError

  const swipedPetIds = swipes.map((swipe) => swipe.swiped_pet_id)
  let query = supabase
    .from('pets')
    .select(petColumns)
    .neq('owner_id', ownerId)
    .order('created_at', { ascending: true })

  if (swipedPetIds.length > 0) {
    query = query.not('id', 'in', `(${swipedPetIds.join(',')})`)
  }

  const { data, error } = await query

  if (error) throw error

  return data
}

export async function addPet(pet: PetData, photo: File | null): Promise<Pet> {
  const owner = await getMyOwner()
  if (!owner) throw new Error('You must be signed in to add a pet.')
  if (!photo) throw new Error('Choose a photo for your pet.')

  const photoUrl = await uploadPetPhoto(photo)

  const { data, error } = await supabase
    .from('pets')
    .insert({ ...pet, owner_id: owner.id, photo_url: photoUrl })
    .select()
    .single()

  if (error) throw error

  return data
}

export async function updatePet(
  id: number,
  ownerId: number,
  pet: PetData,
  photo: File | null,
): Promise<Pet> {
  const photoUrl = photo ? await uploadPetPhoto(photo) : pet.photo_url
  const { data, error } = await supabase
    .from('pets')
    .update({ ...pet, photo_url: photoUrl, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('owner_id', ownerId)
    .select()
    .single()

  if (error) throw error

  return data
}
