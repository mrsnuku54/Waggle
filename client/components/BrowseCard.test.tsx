// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import BrowseCard from './BrowseCard'
import type { Pet } from '../../models/pets'

const samplePet: Pet = {
  id: 2,
  owner_id: 1,
  name: 'Luna',
  species: 'Dog',
  breed: 'Border Collie',
  age: 3,
  size: 'medium',
  bio: 'Endless energy, looking for a running buddy.',
  likes: 'Frisbee, long walks',
  dislikes: null,
  photo_url: '/images/sample-pet.webp',
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
}

afterEach(() => {
  cleanup()
})

describe('BrowseCard', () => {
  it('renders the pet name, photo, and Zoom top toggle on the front', () => {
    render(<BrowseCard pet={samplePet} />)

    const img = screen.getByAltText('Luna') as HTMLImageElement
    expect(img).toBeTruthy()
    expect(img.getAttribute('src')).toBe('/images/sample-pet.webp')
    expect(img.className).toContain('object-contain')
    expect(screen.getAllByText('Luna').length).toBeGreaterThanOrEqual(1)

    const zoomButton = screen.getByRole('button', { name: 'Zoom top' })
    expect(zoomButton.getAttribute('aria-pressed')).toBe('false')
  })

  it('flips on click and Enter/Space to show pet details and Not given fallbacks', () => {
    render(<BrowseCard pet={samplePet} />)

    const card = screen.getByRole('button', {
      name: 'Luna. Press Enter to flip the card.',
    })
    expect(card.getAttribute('aria-pressed')).toBe('false')

    fireEvent.click(card)
    expect(card.getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByText('Border Collie')).toBeTruthy()
    expect(
      screen.getByText('Endless energy, looking for a running buddy.'),
    ).toBeTruthy()
    expect(screen.getByText('Not given')).toBeTruthy()

    fireEvent.keyDown(card, { key: 'Enter' })
    expect(card.getAttribute('aria-pressed')).toBe('false')

    fireEvent.keyDown(card, { key: ' ' })
    expect(card.getAttribute('aria-pressed')).toBe('true')
  })

  it('toggles Zoom top and Full photo without flipping the card', () => {
    render(<BrowseCard pet={samplePet} />)

    const card = screen.getByRole('button', {
      name: 'Luna. Press Enter to flip the card.',
    })
    const zoomButton = screen.getByRole('button', { name: 'Zoom top' })
    const img = screen.getByAltText('Luna')

    fireEvent.click(zoomButton)

    expect(card.getAttribute('aria-pressed')).toBe('false')
    expect(
      screen
        .getByRole('button', { name: 'Full photo' })
        .getAttribute('aria-pressed'),
    ).toBe('true')
    expect(img.className).toContain('object-cover')
    expect(img.className).toContain('object-top')
  })

  it('calls onSwipe with true for ArrowRight and false for ArrowLeft when swipeable', async () => {
    const onSwipeRight = vi.fn()
    const { unmount } = render(
      <BrowseCard pet={samplePet} onSwipe={onSwipeRight} />,
    )

    fireEvent.keyDown(window, { key: 'ArrowRight' })
    await waitFor(() => {
      expect(onSwipeRight).toHaveBeenCalledTimes(1)
      expect(onSwipeRight).toHaveBeenCalledWith(true)
    })

    unmount()

    const onSwipeLeft = vi.fn()
    render(<BrowseCard pet={samplePet} onSwipe={onSwipeLeft} />)

    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    await waitFor(() => {
      expect(onSwipeLeft).toHaveBeenCalledTimes(1)
      expect(onSwipeLeft).toHaveBeenCalledWith(false)
    })
  })

  it('does not trigger swipe callbacks when onSwipe is not provided', () => {
    render(<BrowseCard pet={samplePet} />)

    expect(() => {
      fireEvent.keyDown(window, { key: 'ArrowRight' })
      fireEvent.keyDown(window, { key: 'ArrowLeft' })
    }).not.toThrow()
  })
})
