import { useNavigate } from 'react-router'
import waggleBg from '../assets/photoWithNoWaggle.png'
import PetForm from '../components/PetForm'
import { useAddPet } from '../hooks/useAddPet'
import { PetData } from '../../models/pets'

function NewPet() {
  const addPet = useAddPet()
  const navigate = useNavigate()

  function handleSubmit(pet: PetData, photo: File | null) {
    addPet.mutate(
      { pet, photo },
      {
        onSuccess: () => navigate('/'),
      },
    )
  }

  return (
    <section className="new-pet relative flex min-h-[calc(100vh-6rem)] flex-col items-center justify-center gap-6 px-4 py-10">
      {/* Full-page background image */}
      <div
        aria-hidden="true"
        style={{ backgroundImage: `url(${waggleBg})` }}
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
      />

      {/* Shaded overlay so the form card & navbar pop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-slate-950/55 backdrop-blur-[1px]"
      />

      {/* Dark translucent glass container with golden glow */}
      <div className="relative z-20 w-full max-w-xl">
        <div
          aria-hidden="true"
          className="pet-card-glow pointer-events-none absolute -inset-1.5 rounded-3xl bg-amber-300/20 blur-xl"
        />

        <div className="relative rounded-3xl border-2 border-amber-300/75 bg-slate-950/65 p-6 shadow-2xl shadow-black/60 ring-1 ring-violet-300/25 backdrop-blur-md sm:p-8">
          <div className="mb-6 border-b border-violet-300/25 pb-4 text-center">
            <h1 className="text-2xl font-extrabold uppercase tracking-wide text-amber-300 sm:text-3xl">
              Add your pet
            </h1>
            <p className="mt-1 text-sm font-medium text-violet-100/80">
              Create a profile so your pet can start matching nearby
            </p>
          </div>

          {addPet.isError && (
            <p
              role="alert"
              className="mb-5 rounded-xl border border-rose-400/50 bg-rose-950/85 px-4 py-3 text-sm font-medium text-rose-200 shadow"
            >
              Could not save your pet: {addPet.error.message}
            </p>
          )}

          <PetForm
            onSubmit={handleSubmit}
            submitLabel="Save pet"
            isSubmitting={addPet.isPending}
          />
        </div>
      </div>
    </section>
  )
}

export default NewPet
