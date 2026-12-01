// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Nav from './Nav'

vi.mock('./NotificationNavLink', () => ({
  default: () => <a href="/notifications">Notifications</a>,
}))

afterEach(() => {
  cleanup()
})

describe('Nav', () => {
  it('shows Log out when logged in and calls onLogout when clicked', () => {
    const onLogout = vi.fn()
    render(
      <MemoryRouter>
        <Nav isLoggedIn={true} onLogout={onLogout} />
      </MemoryRouter>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }))

    expect(onLogout).toHaveBeenCalled()
  })

  it('shows Log in and Sign up when logged out', () => {
    render(
      <MemoryRouter>
        <Nav isLoggedIn={false} onLogout={vi.fn()} />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Log in' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Sign up' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Log out' })).toBeNull()
  })

  it('shows the Waggle logo as a link to the home page', () => {
    render(
      <MemoryRouter>
        <Nav isLoggedIn={false} onLogout={vi.fn()} />
      </MemoryRouter>,
    )

    const logoLink = screen.getByRole('link', { name: 'Waggle' })

    expect(logoLink.getAttribute('href')).toBe('/')
    expect(screen.getByAltText('Waggle').getAttribute('src')).toBe(
      '/images/waggle.png',
    )
  })

  it('shows the app links when logged in', () => {
    render(
      <MemoryRouter>
        <Nav isLoggedIn={true} onLogout={vi.fn()} />
      </MemoryRouter>,
    )

    expect(screen.getByRole('link', { name: 'Browse' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Matches' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Notifications' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Settings' })).toBeTruthy()
    expect(screen.queryByRole('link', { name: 'Log in' })).toBeNull()
  })

  it('hides the app links when logged out', () => {
    render(
      <MemoryRouter>
        <Nav isLoggedIn={false} onLogout={vi.fn()} />
      </MemoryRouter>,
    )

    expect(screen.queryByRole('link', { name: 'Browse' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Matches' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Settings' })).toBeNull()
  })

  it('marks the link for the current page', () => {
    render(
      <MemoryRouter initialEntries={['/browse']}>
        <Nav isLoggedIn={true} onLogout={vi.fn()} />
      </MemoryRouter>,
    )

    expect(
      screen.getByRole('link', { name: 'Browse' }).getAttribute('aria-current'),
    ).toBe('page')
    expect(
      screen
        .getByRole('link', { name: 'Matches' })
        .getAttribute('aria-current'),
    ).toBeNull()
  })
})
