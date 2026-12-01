// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import Browse from './Browse'
import { addSwipe } from '../apis/swipes'
import { useOwner } from '../hooks/useOwner'
import { useMyPets } from '../hooks/useMyPets'
import { useBrowsePets } from '../hooks/useBrowsePets'
import { sampleOwner, samplePets, sampleBrowsePets } from '../data/sampleData'

// jsdom has no matchMedia, which the card's animation code can ask for
if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia
}

vi.mock('../apis/swipes', () => ({
  addSwipe: vi.fn().mockResolvedValue(undefined),
}))

vi.mock('../hooks/useOwner', () => ({ useOwner: vi.fn() }))
vi.mock('../hooks/useMyPets', () => ({ useMyPets: vi.fn() }))
vi.mock('../hooks/useBrowsePets', () => ({ useBrowsePets: vi.fn() }))

function renderBrowse() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  })

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <Browse />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.mocked(useOwner).mockReturnValue({
    data: { ...sampleOwner, location: 'Auckland' },
    isPending: false,
    isError: false,
  } as ReturnType<typeof useOwner>)
  vi.mocked(useMyPets).mockReturnValue({
    data: samplePets,
    isPending: false,
    isError: false,
  } as ReturnType<typeof useMyPets>)
  vi.mocked(useBrowsePets).mockReturnValue({
    data: sampleBrowsePets,
    isPending: false,
    isError: false,
  } as ReturnType<typeof useBrowsePets>)
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('Browse page', () => {
  it('shows Like and Pass buttons for the first pet', () => {
    renderBrowse()

    expect(screen.getByAltText('Luna')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Like Luna' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Pass on Luna' })).toBeTruthy()
  })

  it('lets me choose which of my pets to swipe as', async () => {
    const secondPet = { ...samplePets[0], id: 5, name: 'Mittens' }
    vi.mocked(useMyPets).mockReturnValue({
      data: [...samplePets, secondPet],
      isPending: false,
      isError: false,
    } as ReturnType<typeof useMyPets>)

    renderBrowse()

    fireEvent.change(screen.getByLabelText('Choose which pet to swipe as'), {
      target: { value: '5' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Like Luna' }))

    await waitFor(() => expect(addSwipe).toHaveBeenCalled())
    expect(vi.mocked(addSwipe).mock.calls[0][0]).toEqual({
      swiper_pet_id: 5,
      swiped_pet_id: 2,
      liked: true,
    })
  })

  it('keeps the pet selector available when there are no more profiles', () => {
    vi.mocked(useMyPets).mockReturnValue({
      data: [...samplePets, { ...samplePets[0], id: 5, name: 'Mittens' }],
      isPending: false,
      isError: false,
    } as ReturnType<typeof useMyPets>)
    vi.mocked(useBrowsePets).mockReturnValue({
      data: [],
      isPending: false,
      isError: false,
    } as ReturnType<typeof useBrowsePets>)

    renderBrowse()

    expect(screen.getByText('No more pets in your location')).toBeTruthy()
    expect(
      screen.getByLabelText('Choose which pet to swipe as'),
    ).toBeTruthy()
  })

  it('asks the owner to set a location before browsing', () => {
    vi.mocked(useOwner).mockReturnValue({
      data: { ...sampleOwner, location: null },
      isPending: false,
      isError: false,
    } as ReturnType<typeof useOwner>)

    renderBrowse()

    expect(
      screen.getByText(
        'Choose your location before browsing pets in your region.',
      ),
    ).toBeTruthy()
    expect(
      screen
        .getByRole('link', { name: 'Set your location' })
        .getAttribute('href'),
    ).toBe('/settings')
    expect(screen.queryByAltText('Luna')).toBeNull()
  })

  it('clicking Like calls the API with liked: true and moves on', async () => {
    renderBrowse()

    fireEvent.click(screen.getByRole('button', { name: 'Like Luna' }))

    await waitFor(() => expect(addSwipe).toHaveBeenCalled())
    expect(vi.mocked(addSwipe).mock.calls[0][0]).toEqual({
      swiper_pet_id: 1,
      swiped_pet_id: 2,
      liked: true,
    })
    expect(screen.getByAltText('Biscuit')).toBeTruthy()
  })

  it('clicking Pass calls the API with liked: false', async () => {
    renderBrowse()

    fireEvent.click(screen.getByRole('button', { name: 'Pass on Luna' }))

    await waitFor(() => expect(addSwipe).toHaveBeenCalled())
    expect(vi.mocked(addSwipe).mock.calls[0][0]).toEqual(
      expect.objectContaining({ swiped_pet_id: 2, liked: false }),
    )
  })

  it("shows no more pets in the owner's location after the last pet", async () => {
    renderBrowse()

    fireEvent.click(screen.getByRole('button', { name: 'Pass on Luna' }))
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Pass on Biscuit' }),
      ).toBeTruthy(),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Pass on Biscuit' }))
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Pass on Pippa' }),
      ).toBeTruthy(),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Pass on Pippa' }))

    await waitFor(() =>
      expect(screen.getByText('No more pets in your location')).toBeTruthy(),
    )
  })

  it('right arrow key likes the pet and moves on', async () => {
    renderBrowse()

    fireEvent.keyDown(document.body, { key: 'ArrowRight' })

    await waitFor(() => expect(addSwipe).toHaveBeenCalled(), { timeout: 2000 })
    expect(vi.mocked(addSwipe).mock.calls[0][0]).toEqual({
      swiper_pet_id: 1,
      swiped_pet_id: 2,
      liked: true,
    })
    await waitFor(() => expect(screen.getByAltText('Biscuit')).toBeTruthy())
  })

  it('left arrow key passes on the pet', async () => {
    renderBrowse()

    fireEvent.keyDown(document.body, { key: 'ArrowLeft' })

    await waitFor(() => expect(addSwipe).toHaveBeenCalled(), { timeout: 2000 })
    expect(vi.mocked(addSwipe).mock.calls[0][0]).toEqual(
      expect.objectContaining({ swiped_pet_id: 2, liked: false }),
    )
  })

  it('only saves one swipe if the arrow key is pressed repeatedly', async () => {
    renderBrowse()

    fireEvent.keyDown(document.body, { key: 'ArrowRight' })
    fireEvent.keyDown(document.body, { key: 'ArrowRight' })
    fireEvent.keyDown(document.body, { key: 'ArrowRight' })

    await waitFor(() => expect(addSwipe).toHaveBeenCalled(), { timeout: 2000 })
    expect(addSwipe).toHaveBeenCalledTimes(1)
  })

  it('shows an error and keeps the same pet if saving a swipe fails', async () => {
    vi.mocked(addSwipe).mockRejectedValueOnce(new Error('boom'))
    renderBrowse()

    fireEvent.keyDown(document.body, { key: 'ArrowRight' })

    await waitFor(
      () =>
        expect(
          screen.getByText('Could not save your last swipe: boom'),
        ).toBeTruthy(),
      { timeout: 2000 },
    )
    expect(screen.getByAltText('Luna')).toBeTruthy()
    expect(screen.queryByAltText('Biscuit')).toBeNull()
  })
})
