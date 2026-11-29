import { Owner } from '../../models/owners'
import { supabase } from '../../supabase'

export async function getMyOwner(): Promise<Owner | null> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError) throw authError
  if (!user) return null

  const { data, error } = await supabase
    .from('owners')
    .select('id, auth_id, name, email, location, created_at')
    .eq('auth_id', user.id)
    .single()

  if (error) throw error

  return data
}

export async function updateMyLocation(location: string) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError) throw authError
  if (!user) throw new Error('You must be signed in to update your location.')

  const { error } = await supabase
    .from('owners')
    .update({ location })
    .eq('auth_id', user.id)
    .select('auth_id')
    .single()

  if (error) throw error
}

export async function addOwner(
  owner: Pick<Owner, 'name' | 'email'>,
): Promise<Owner> {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data, error } = await supabase
    .from('owners')
    .insert({ name: owner.name, email: owner.email, auth_id: user?.auth_id })
    .select()
    .single()

  if (error) {
    throw new Error(error.message)
  }

  return data
}
