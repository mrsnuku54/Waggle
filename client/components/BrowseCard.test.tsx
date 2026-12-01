// @vitest-environment jsdom
import { describe, it, expect, afterEach, vi } from 'vitest'
import {
  render,
  screen,
  cleanup,
  fireEvent,
  waitFor,
} from '@testing-library/react'
import BrowseCard from './BrowseCard'
import { sampleBrowsePets } from '../data/sampleData'

// jsdom has no matchMedia, which the animation library checks for "reduce motion"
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

const luna = sampleBrowsePets[0]

function renderCard() {
  const onSwipe = vi.fn()
  render(<BrowseCard pet={luna} onSwipe={onSwipe} />)
  return { onSwipe }
}

// Which face is hidden from screen readers? Returns 'true' or 'false'.
function frontHidden() {
  return screen
    .getByAltText('Luna')
    .closest('[aria-hidden]')
    ?.getAttribute('aria-hidden')
}

function backHidden() {
  return screen
    .getByText('Border Collie')
    .closest('[aria-hidden]')
    ?.getAttribute('aria-hidden')
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('BrowseCard', () => {
  it('shows the photo and name first', () => {
    renderCard()

    expect(screen.getByAltText('Luna')).toBeTruthy()
    expect(frontHidden()).toBe('false')
    expect(backHidden()).toBe('true')
    expect(
      screen.getByRole('button', { name: /Luna/ }).getAttribute('aria-pressed'),
    ).toBe('false')
  })

  it('flips to the details side when clicked', () => {
    renderCard()

    fireEvent.click(screen.getByRole('button', { name: /Luna/ }))

    expect(screen.getByText('Border Collie')).toBeTruthy()
    expect(screen.getByText('Frisbee, long walks')).toBeTruthy()
    expect(frontHidden()).toBe('true')
    expect(backHidden()).toBe('false')
    expect(
      screen.getByRole('button', { name: /Luna/ }).getAttribute('aria-pressed'),
    ).toBe('true')
  })

  it('flips back to the front when clicked again', () => {
    renderCard()
    const card = screen.getByRole('button', { name: /Luna/ })

    fireEvent.click(card)
    fireEvent.click(card)

    expect(frontHidden()).toBe('false')
    expect(backHidden()).toBe('true')
  })

  it('flips with the Enter key', () => {
    renderCard()

    fireEvent.keyDown(screen.getByRole('button', { name: /Luna/ }), {
      key: 'Enter',
    })

    expect(frontHidden()).toBe('true')
    expect(backHidden()).toBe('false')
  })

  it('shows "Not given" for missing details', () => {
    render(
      <BrowseCard
        pet={{ ...luna, breed: '', age: null, bio: '' }}
        onSwipe={vi.fn()}
      />,
    )

    expect(screen.getAllByText('Not given').length).toBe(3)
  })

  it('right arrow calls onSwipe with liked: true', async () => {
    const { onSwipe } = renderCard()

    fireEvent.keyDown(document.body, { key: 'ArrowRight' })

    await waitFor(() => expect(onSwipe).toHaveBeenCalledWith(true), {
      timeout: 2000,
    })
  })

  it('left arrow calls onSwipe with liked: false', async () => {
    const { onSwipe } = renderCard()

    fireEvent.keyDown(document.body, { key: 'ArrowLeft' })

    await waitFor(() => expect(onSwipe).toHaveBeenCalledWith(false), {
      timeout: 2000,
    })
  })

  it('only swipes once if the arrow key is pressed repeatedly', async () => {
    const { onSwipe } = renderCard()

    fireEvent.keyDown(document.body, { key: 'ArrowRight' })
    fireEvent.keyDown(document.body, { key: 'ArrowRight' })
    fireEvent.keyDown(document.body, { key: 'ArrowRight' })

    await waitFor(() => expect(onSwipe).toHaveBeenCalled(), { timeout: 2000 })
    expect(onSwipe).toHaveBeenCalledTimes(1)
  })
})
