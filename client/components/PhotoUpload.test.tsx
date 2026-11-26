// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import PhotoUpload, { PhotoDraft } from './PhotoUpload'

function makeFile(name: string) {
	return new File(['photo'], name, { type: 'image/png' })
}

function makeDraft(name: string): PhotoDraft {
	return { file: makeFile(name), previewUrl: `blob:${name}`, alt: '' }
}

beforeEach(() => {
	let count = 0
	URL.createObjectURL = vi.fn(() => `blob:preview-${++count}`)
	URL.revokeObjectURL = vi.fn()
})

afterEach(() => {
	cleanup()
})

describe('PhotoUpload', () => {
	it('renders the add photos input with a label', () => {
		render(<PhotoUpload photos={[]} onChange={vi.fn()} />)

		expect(screen.getByLabelText('Add photos')).toBeTruthy()
	})

	it('adds the chosen photos with previews', () => {
		const onChange = vi.fn()
		render(<PhotoUpload photos={[]} onChange={onChange} />)

		fireEvent.change(screen.getByLabelText('Add photos'), {
			target: { files: [makeFile('max-1.png'), makeFile('max-2.png')] },
		})

		const added = onChange.mock.calls[0][0] as PhotoDraft[]
		expect(added).toHaveLength(2)
		expect(added[0].previewUrl).toBe('blob:preview-1')
	})

	it('shows an error and does not add a 4th photo', () => {
		const onChange = vi.fn()
		const threePhotos = [makeDraft('a.png'), makeDraft('b.png'), makeDraft('c.png')]
		render(<PhotoUpload photos={threePhotos} onChange={onChange} />)

		fireEvent.change(screen.getByLabelText('Add photos'), {
			target: { files: [makeFile('d.png')] },
		})

		expect(screen.getByRole('alert').textContent).toBe('You can add up to 3 photos')
		expect(onChange).not.toHaveBeenCalled()
	})

	it('removes a photo', () => {
		const onChange = vi.fn()
		const twoPhotos = [makeDraft('a.png'), makeDraft('b.png')]
		render(<PhotoUpload photos={twoPhotos} onChange={onChange} />)

		fireEvent.click(screen.getByRole('button', { name: 'Remove photo 1' }))

		expect(onChange).toHaveBeenCalledWith([twoPhotos[1]])
	})
})
