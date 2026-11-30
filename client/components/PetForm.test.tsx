// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import PetForm from './PetForm'

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:preview')
})

afterEach(() => {
  cleanup()
})

describe('PetForm', () => {
  it('renders every field with a label', () => {
    render(<PetForm onSubmit={vi.fn()} submitLabel="Save pet" />)

    const labels = ['Name *', 'Add photo', 'Species', 'Breed', 'Age', 'Size', 'Bio', 'Likes', 'Dislikes']
    labels.forEach((label) => {
      expect(screen.getByLabelText(label)).toBeTruthy()
    })
  })

  it('shows errors and does not submit when name and photo are empty', () => {
    const onSubmit = vi.fn()
    render(<PetForm onSubmit={onSubmit} submitLabel="Save pet" />)

    fireEvent.click(screen.getByRole('button', { name: 'Save pet' }))

    expect(screen.getByText('Name is required')).toBeTruthy()
    expect(screen.getByText('Photo is required')).toBeTruthy()
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits the pet when name and photo are filled in', () => {
    const onSubmit = vi.fn()
    render(<PetForm onSubmit={onSubmit} submitLabel="Save pet" />)

    fireEvent.change(screen.getByLabelText('Name *'), { target: { value: 'Max' } })
    const photo = new File(['photo'], 'max.png', { type: 'image/png' })
    fireEvent.change(screen.getByLabelText('Add photo'), {
      target: { files: [photo] },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save pet' }))

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Max', photo_url: '', age: null }),
      photo,
    )
  })

  it("shows the pet's current details when given initial values", () => {
    render(
      <PetForm
        initialValues={{
          name: 'Max',
          species: 'Dog',
          breed: 'Labrador',
          age: 4,
          size: 'large',
          bio: 'Loves fetch and belly rubs.',
          likes: '',
          dislikes: '',
          photo_url: '/images/sample-pet.webp',
        }}
        onSubmit={vi.fn()}
        submitLabel="Save changes"
      />,
    )

    expect((screen.getByLabelText('Name *') as HTMLInputElement).value).toBe('Max')
    expect((screen.getByLabelText('Breed') as HTMLInputElement).value).toBe('Labrador')
    expect((screen.getByLabelText('Age') as HTMLInputElement).value).toBe('4')
    expect((screen.getByLabelText('Size') as HTMLSelectElement).value).toBe('large')
  })
})
