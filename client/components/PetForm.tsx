import { useState, FormEvent, ChangeEvent } from 'react'
import { PetData } from '../../models/pets'
import PhotoUpload, { PhotoDraft } from './PhotoUpload'

interface Props {
  initialValues?: PetData
  onSubmit: (pet: PetData, photoFile: File | null) => void
  submitLabel: string
  isSubmitting?: boolean
}

const emptyForm = {
  name: '',
  species: '',
  breed: '',
  age: '',
  size: '',
  bio: '',
  likes: '',
  dislikes: '',
  photo_url: '',
}

const labelStyles =
  'block text-xs font-bold uppercase tracking-wider text-amber-900'

const inputStyles =
  'mt-1.5 w-full rounded-xl border-2 border-amber-300/90 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 shadow-sm ' +
  'placeholder:text-slate-400 transition-all duration-150 ' +
  'hover:border-amber-400 focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-300/40'

function PetForm({
  initialValues,
  onSubmit,
  submitLabel,
  isSubmitting = false,
}: Props) {
  const [form, setForm] = useState(
    initialValues
      ? { ...initialValues, age: initialValues.age?.toString() ?? '' }
      : emptyForm,
  )
  const [photo, setPhoto] = useState<PhotoDraft | null>(
    initialValues?.photo_url ? { previewUrl: initialValues.photo_url } : null,
  )
  const [errors, setErrors] = useState({ name: '', photo: '' })

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    const newErrors = {
      name: form.name.trim() ? '' : 'Name is required',
      photo: photo ? '' : 'Photo is required',
    }
    setErrors(newErrors)

    if (newErrors.name || newErrors.photo) return

    onSubmit(
      {
        ...form,
        age: form.age ? Number(form.age) : null,
        photo_url: photo?.file
          ? (initialValues?.photo_url ?? '')
          : photo.previewUrl,
      },
      photo?.file ?? null,
    )
  }

  return (
    <form
      className="pet-form flex flex-col gap-5"
      onSubmit={handleSubmit}
      noValidate
    >
      {/* Name */}
      <div className="form-field">
        <label htmlFor="name" className={labelStyles}>
          Name <span className="text-rose-600">*</span>
        </label>
        <input
          id="name"
          name="name"
          placeholder="e.g. Barnaby"
          value={form.name}
          onChange={handleChange}
          aria-invalid={!!errors.name}
          aria-describedby="name-error"
          className={`${inputStyles} ${
            errors.name
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-300/40'
              : ''
          }`}
        />
        {errors.name && (
          <p
            id="name-error"
            className="form-error mt-1.5 text-xs font-semibold text-rose-600"
          >
            {errors.name}
          </p>
        )}
      </div>

      {/* Photo upload framed card */}
      <div className="rounded-2xl border-2 border-dashed border-amber-300/90 bg-white/75 p-4 shadow-inner">
        <PhotoUpload
          photo={photo}
          onChange={(updatedPhoto) => {
            setPhoto(updatedPhoto)
            if (updatedPhoto) setErrors({ ...errors, photo: '' })
          }}
          altText={form.name.trim() || 'Pet photo'}
        />
        {errors.photo && (
          <p
            role="alert"
            className="form-error mt-2 text-xs font-semibold text-rose-600"
          >
            {errors.photo}
          </p>
        )}
      </div>

      {/* Species & Breed */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="form-field">
          <label htmlFor="species" className={labelStyles}>
            Species
          </label>
          <input
            id="species"
            name="species"
            placeholder="e.g. Dog, Cat"
            value={form.species}
            onChange={handleChange}
            className={inputStyles}
          />
        </div>

        <div className="form-field">
          <label htmlFor="breed" className={labelStyles}>
            Breed
          </label>
          <input
            id="breed"
            name="breed"
            placeholder="e.g. Golden Retriever"
            value={form.breed}
            onChange={handleChange}
            className={inputStyles}
          />
        </div>
      </div>

      {/* Age & Size dropdown */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="form-field">
          <label htmlFor="age" className={labelStyles}>
            Age (years)
          </label>
          <input
            id="age"
            name="age"
            type="number"
            min="0"
            placeholder="e.g. 3"
            value={form.age}
            onChange={handleChange}
            className={inputStyles}
          />
        </div>

        <div className="form-field">
          <label htmlFor="size" className={labelStyles}>
            Size
          </label>
          <div className="relative mt-1.5">
            <select
              id="size"
              name="size"
              value={form.size}
              onChange={handleChange}
              className="w-full cursor-pointer appearance-none rounded-xl border-2 border-amber-300/90 bg-white py-2.5 pl-3.5 pr-10 text-sm font-semibold text-slate-900 shadow-sm transition-all duration-150 hover:border-amber-400 focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-300/40"
            >
              <option value="">Choose a size</option>
              <option value="small">Small</option>
              <option value="medium">Medium</option>
              <option value="large">Large</option>
            </select>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-amber-800"
            >
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </div>
        </div>
      </div>

      {/* Bio */}
      <div className="form-field">
        <label htmlFor="bio" className={labelStyles}>
          Bio
        </label>
        <textarea
          id="bio"
          name="bio"
          rows={3}
          placeholder="Tell other pets a bit about yourself..."
          value={form.bio}
          onChange={handleChange}
          className={inputStyles}
        />
      </div>

      {/* Likes & Dislikes */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="form-field">
          <label htmlFor="likes" className={labelStyles}>
            Likes
          </label>
          <input
            id="likes"
            name="likes"
            placeholder="e.g. Beach walks, tennis balls"
            value={form.likes}
            onChange={handleChange}
            className={inputStyles}
          />
        </div>

        <div className="form-field">
          <label htmlFor="dislikes" className={labelStyles}>
            Dislikes
          </label>
          <input
            id="dislikes"
            name="dislikes"
            placeholder="e.g. Vacuum cleaners, baths"
            value={form.dislikes}
            onChange={handleChange}
            className={inputStyles}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-2 w-full cursor-pointer rounded-2xl border-2 border-amber-400 bg-amber-300 px-6 py-3 text-base font-extrabold uppercase tracking-wide text-slate-950 shadow-lg shadow-amber-950/15 transition-all duration-150 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? 'Saving…' : submitLabel}
      </button>
    </form>
  )
}

export default PetForm
