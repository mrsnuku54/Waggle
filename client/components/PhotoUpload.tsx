import { ChangeEvent, useState } from 'react'

export interface PhotoDraft {
  file?: File
  previewUrl: string
}

interface Props {
  photo: PhotoDraft | null
  onChange: (photo: PhotoDraft | null) => void
  altText: string
}

function PhotoUpload({ photo, onChange, altText }: Props) {
  const [error, setError] = useState('')

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''

    if (!file) return

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError('Choose a JPEG, PNG, or WebP image.')
      return
    }

    if (photo?.file) URL.revokeObjectURL(photo.previewUrl)
    setError('')
    onChange({ file, previewUrl: URL.createObjectURL(file) })
  }

  function handleRemove() {
    if (photo?.file) URL.revokeObjectURL(photo.previewUrl)
    setError('')
    onChange(null)
  }

  return (
    <fieldset className="photo-upload flex flex-col gap-3">
      <legend className="text-xs font-bold uppercase tracking-wider text-amber-900">
        Pet photo <span className="text-rose-600">*</span>
      </legend>

      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center gap-2 rounded-xl border-2 border-amber-300/90 bg-white px-4 py-2.5 text-sm font-bold text-slate-900 shadow-sm transition-all duration-150 hover:border-amber-400 hover:bg-amber-100/70 focus-within:ring-4 focus-within:ring-amber-300/40">
          <span aria-hidden="true">📷</span>
          <label htmlFor="photo" className="cursor-pointer">
            {photo ? 'Change photo' : 'Add photo'}
          </label>
        </div>

        <input
          id="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          aria-describedby="photo-error"
          className="sr-only"
        />

        <span className="text-xs font-medium text-slate-600">
          JPEG, PNG, or WebP
        </span>
      </div>

      {error && (
        <p
          id="photo-error"
          role="alert"
          className="form-error text-xs font-semibold text-rose-600"
        >
          {error}
        </p>
      )}

      {photo && (
        <div className="photo-preview mt-1 flex items-center gap-4 rounded-2xl border-2 border-amber-300/80 bg-amber-50/90 p-3 shadow-sm">
          <img
            src={photo.previewUrl}
            alt={altText}
            width={112}
            height={112}
            className="h-28 w-28 shrink-0 rounded-xl border-2 border-amber-300 object-cover shadow-md"
          />
          <div className="flex flex-col items-start gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-900">
              Photo ready
            </p>
            <button
              type="button"
              onClick={handleRemove}
              className="cursor-pointer rounded-xl border-2 border-rose-300 bg-white px-3.5 py-1.5 text-xs font-bold text-rose-700 shadow-sm transition-all duration-150 hover:border-rose-500 hover:bg-rose-600 hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-300/40"
            >
              Remove photo
            </button>
          </div>
        </div>
      )}
    </fieldset>
  )
}

export default PhotoUpload
