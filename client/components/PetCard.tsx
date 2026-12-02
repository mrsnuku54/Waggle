import { useState } from 'react'
import { Pet } from '../../models/pets'

interface Props {
  pet: Pet
}

function PetCard({ pet }: Props) {
  const [showFullPhoto, setShowFullPhoto] = useState(false)

  return (
    <article className="overflow-hidden rounded-2xl border border-violet-300/25 bg-slate-900/75 text-violet-50 shadow-inner">
      {/* Portrait Frame with Top-Center Face Focus or Full-Body Fit */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-slate-950">
        {/* Soft blurred ambient fill visible when viewing full uncropped photo */}
        {showFullPhoto ? (
          <img
            src={pet.photo_url}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-xl"
          />
        ) : null}

        <img
          src={pet.photo_url}
          alt={pet.name}
          className={`relative h-full w-full transition-all duration-300 ${
            showFullPhoto
              ? 'object-contain p-1.5'
              : 'object-cover object-[50%_20%]'
          }`}
        />

        {/* Subtle bottom vignette so name area transitions smoothly */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/85 to-transparent"
        />

        {/* Framing toggle: Face/Top-Half Crop vs Whole Body */}
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            setShowFullPhoto((prev) => !prev)
          }}
          aria-pressed={showFullPhoto}
          title={
            showFullPhoto
              ? 'Switch to face & upper-body crop'
              : 'Show full uncropped photo'
          }
          className="absolute right-2.5 top-2.5 cursor-pointer rounded-full border border-amber-300/60 bg-slate-950/75 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 shadow-md backdrop-blur-md transition hover:border-amber-300 hover:bg-amber-300 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          {showFullPhoto ? 'Face crop' : 'Full photo'}
        </button>
      </div>

      {/* Pet Name & Breed */}
      <div className="p-4">
        <h3 className="text-xl font-extrabold tracking-wide text-amber-300">
          {pet.name}
        </h3>
        {pet.breed ? (
          <p className="mt-0.5 text-sm font-semibold text-violet-200/85">
            {pet.breed}
          </p>
        ) : null}
      </div>
    </article>
  )
}

export default PetCard
