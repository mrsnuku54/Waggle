// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import HomeView from './HomeView'
import { sampleOwner, samplePets, sampleBrowsePets } from '../data/sampleData'
import { Owner } from '../../models/owners'
import { Pet } from '../../models/pets'

function renderHome(owner: Owner | null, pets: Pet[]) {
  return render(
    <MemoryRouter>
      <HomeView owner={owner} pets={pets} />
    </MemoryRouter>,
  )
}

afterEach(() => {
  cleanup()
})

describe('HomeView', () => {
  it('shows the tagline and main image when logged out', () => {
    renderHome(null, [])

    expect(screen.getByText('All the swipes, none of the regret!')).toBeTruthy()
    expect(
      screen.getByAltText('Two dogs playing together in a park'),
    ).toBeTruthy()
  })

  it('shows the create pet button when logged in with no pet', () => {
    renderHome(sampleOwner, [])

    expect(
      screen.getByRole('link', { name: 'Create your pet profile' }),
    ).toBeTruthy()
  })

  it('shows the pet and links when logged in with a pet', () => {
    renderHome(sampleOwner, samplePets)

    expect(screen.getByText('Nau mai, haere mai, Sam')).toBeTruthy() 
    expect(screen.getByAltText('Max')).toBeTruthy()
    expect(
      screen
        .getByRole('link', { name: `Edit ${samplePets[0].name}` })
        .getAttribute('href'),
    ).toBe('/pets/1/edit')
  })

  it('lets the owner choose which pet to show when they have more than one', () => {
    renderHome(sampleOwner, [samplePets[0], sampleBrowsePets[1]])

    expect(screen.getByRole('link', { name: 'Edit Max' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Edit Biscuit' })).toBeNull()

    fireEvent.change(screen.getByLabelText('Choose a pet'), {
      target: { value: String(sampleBrowsePets[1].id) },
    })

    expect(screen.getByRole('link', { name: 'Edit Biscuit' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Edit Max' })).toBeNull()
    expect(screen.getByRole('link', { name: 'Add another pet' })).toBeTruthy()
  })

  it('flips the pet card when it is clicked', () => {
    renderHome(sampleOwner, samplePets)

    const card = screen.getByRole('button', { name: /Max/ })
    expect(card.getAttribute('aria-pressed')).toBe('false')

    fireEvent.click(card)

    expect(card.getAttribute('aria-pressed')).toBe('true')
  })

  it('shows a display-only card with no LIKE or PASS labels', () => {
    renderHome(sampleOwner, samplePets)

    expect(screen.queryByText('LIKE')).toBeNull()
    expect(screen.queryByText('PASS')).toBeNull()
  })

  it('shows the next pet on its front side after choosing it', () => {
    renderHome(sampleOwner, [samplePets[0], sampleBrowsePets[1]])

    fireEvent.click(screen.getByRole('button', { name: /Max/ }))

    fireEvent.change(screen.getByLabelText('Choose a pet'), {
      target: { value: String(sampleBrowsePets[1].id) },
    })

    expect(
      screen
        .getByRole('button', { name: /Biscuit/ })
        .getAttribute('aria-pressed'),
    ).toBe('false')
  })
})
