import request from 'superagent'
import { Owner } from '../../models/owners'
import { supabase } from '../../supabase'

const rootURL = new URL(`/api/v1`, document.baseURI)

export async function updateMyLocation(location: string) {
  await request.patch(`${rootURL}/owners/me`).send({ location })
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
