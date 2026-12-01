import { afterEach, describe, expect, it, vi } from 'vitest'
import { getBrowsePets } from './pets'

const rpc = vi.hoisted(() => vi.fn())

vi.mock('../../supabase', () => ({
  supabase: { rpc },
}))

afterEach(() => {
  vi.clearAllMocks()
})

describe('getBrowsePets', () => {
  it('uses the authenticated, location-filtered browse RPC', async () => {
    const pets = [{ id: 8, name: 'Milo' }]
    rpc.mockResolvedValue({ data: pets, error: null })

    await expect(getBrowsePets(12)).resolves.toEqual(pets)
    expect(rpc).toHaveBeenCalledWith('get_browse_pets', { p_swiper_pet_id: 12 })
  })

  it('throws when the browse RPC reports an error', async () => {
    const error = new Error('RPC unavailable')
    rpc.mockResolvedValue({ data: null, error })

    await expect(getBrowsePets(12)).rejects.toBe(error)
  })
})
