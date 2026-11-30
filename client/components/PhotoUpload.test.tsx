// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import PhotoUpload, { PhotoDraft } from './PhotoUpload'

function makeFile(name: string, type = 'image/png') {
	return new File(['photo'], name, { type })
}

beforeEach(() => {
	URL.createObjectURL = vi.fn(() => 'blob:preview')
	URL.revokeObjectURL = vi.fn()
})

afterEach(() => {
	cleanup()
})

describe('PhotoUpload', () => {
	it('renders the add-photo input with a label', () => {
		render(<PhotoUpload photo={null} onChange={vi.fn()} altText="Pet" />)

		expect(screen.getByLabelText('Add photo')).toBeTruthy()
	})

	it('returns a selected image with a preview URL', () => {
		const onChange = vi.fn()
		const file = makeFile('pet.png')
		render(<PhotoUpload photo={null} onChange={onChange} altText="Pet" />)

		fireEvent.change(screen.getByLabelText('Add photo'), {
			target: { files: [file] },
		})

		expect(onChange).toHaveBeenCalledWith({
			file,
			previewUrl: 'blob:preview',
		})
	})

	it('rejects unsupported image types', () => {
		const onChange = vi.fn()
		render(<PhotoUpload photo={null} onChange={onChange} altText="Pet" />)

		fireEvent.change(screen.getByLabelText('Add photo'), {
			target: { files: [makeFile('pet.svg', 'image/svg+xml')] },
		})

		expect(screen.getByRole('alert').textContent).toBe('Choose a JPEG, PNG, or WebP image.')
		expect(onChange).not.toHaveBeenCalled()
	})

	it('removes the selected image and revokes its preview URL', () => {
		const onChange = vi.fn()
		const photo: PhotoDraft = {
			file: makeFile('pet.png'),
			previewUrl: 'blob:preview',
		}
		render(<PhotoUpload photo={photo} onChange={onChange} altText="Pet" />)

		fireEvent.click(screen.getByRole('button', { name: 'Remove photo' }))

		expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview')
		expect(onChange).toHaveBeenCalledWith(null)
	})
})
