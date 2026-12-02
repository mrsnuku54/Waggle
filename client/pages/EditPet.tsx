import { Link, useNavigate, useParams } from 'react-router'
import waggleBg from '../assets/photoWithNoWaggle.png'
import PetForm from '../components/PetForm'
import { useOwner } from '../hooks/useOwner'
import { usePet } from '../hooks/usePet'
import { useUpdatePet } from '../hooks/useUpdatePet'
import { PetData } from '../../models/pets'

function EditPet() {
  const { id } = useParams()
  const navigate = useNavigate()
  const updatePet = useUpdatePet()
  const owner = useOwner()
  const parsedPetId = Number(id)
  const petId =
    Number.isInteger(parsedPetId) && parsedPetId > 0 ? parsedPetId : undefined
  const petQuery = usePet(petId, owner.data?.id)

  const pageShell = (content: React.ReactNode) => (
    <section className="edit-pet relative flex min-h-[calc(100vh-6rem)] flex-col items-center justify-center gap-6 px-4 py-10">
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

      <div className="relative z-20 w-full max-w-xl">
        {/* Ambient golden glow */}
        <div
          aria-hidden="true"
          className="pet-card-glow pointer-events-none absolute -inset-1.5 rounded-3xl bg-amber-300/20 blur-xl"
        />

        <div className="relative rounded-3xl border-2 border-amber-300/75 bg-slate-950/65 p-6 shadow-2xl shadow-black/60 ring-1 ring-violet-300/25 backdrop-blur-md sm:p-8">
          {content}
        </div>
      </div>
    </section>
  )

  if (owner.isPending) {
    return pageShell(
      <p
        role="status"
        className="py-8 text-center text-sm font-medium text-violet-100/85"
      >
        Loading your profile...
      </p>,
    )
  }

  if (owner.isError) {
    return pageShell(
      <p
        role="alert"
        className="rounded-xl border border-rose-400/50 bg-rose-950/85 px-4 py-3 text-center text-sm font-medium text-rose-200"
      >
        Could not load your profile: {owner.error.message}
      </p>,
    )
  }

  if (!owner.data) {
    return pageShell(
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <h1 className="text-2xl font-extrabold uppercase tracking-wide text-amber-300">
          Log in required
        </h1>
        <Link
          to="/login"
          className="rounded-2xl border-2 border-amber-300 bg-amber-300 px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-slate-950 shadow-md transition hover:bg-amber-400"
        >
          Log in to edit your pet
        </Link>
      </div>,
    )
  }

  if (!petId) {
    return pageShell(
      <div className="flex flex-col items-center gap-2 py-4 text-center">
        <h1 className="text-2xl font-extrabold uppercase tracking-wide text-amber-300">
          Pet not found
        </h1>
        <p className="text-sm font-medium text-violet-100/80">
          We could not find that pet.
        </p>
      </div>,
    )
  }

  if (petQuery.isPending) {
    return pageShell(
      <p
        role="status"
        className="py-8 text-center text-sm font-medium text-violet-100/85"
      >
        Loading your pet...
      </p>,
    )
  }

  if (petQuery.isError) {
    return pageShell(
      <p
        role="alert"
        className="rounded-xl border border-rose-400/50 bg-rose-950/85 px-4 py-3 text-center text-sm font-medium text-rose-200"
      >
        Could not load your pet: {petQuery.error.message}
      </p>,
    )
  }

  const pet = petQuery.data

  if (!pet) {
    return pageShell(
      <div className="flex flex-col items-center gap-2 py-4 text-center">
        <h1 className="text-2xl font-extrabold uppercase tracking-wide text-amber-300">
          Pet not found
        </h1>
        <p className="text-sm font-medium text-violet-100/80">
          We could not find that pet.
        </p>
      </div>,
    )
  }

  const currentDetails: PetData = {
    name: pet.name,
    species: pet.species ?? '',
    breed: pet.breed ?? '',
    age: pet.age,
    size: pet.size ?? '',
    bio: pet.bio ?? '',
    likes: pet.likes ?? '',
    dislikes: pet.dislikes ?? '',
    photo_url: pet.photo_url,
  }

  function handleSubmit(updated: PetData, photo: File | null) {
    updatePet.mutate(
      { id: pet.id, ownerId: owner.data.id, pet: updated, photo },
      { onSuccess: () => navigate('/') },
    )
  }

  return pageShell(
    <>
      <div className="mb-6 border-b border-violet-300/25 pb-4 text-center">
        <h1 className="text-2xl font-extrabold uppercase tracking-wide text-amber-300 sm:text-3xl">
          Edit {pet.name}
        </h1>
        <p className="mt-1 text-sm font-medium text-violet-100/80">
          Update your pet&apos;s profile details and photo
        </p>
      </div>

      {updatePet.isError && (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-rose-400/50 bg-rose-950/85 px-4 py-3 text-sm font-medium text-rose-200 shadow"
        >
          Could not save your changes: {updatePet.error.message}
        </p>
      )}

      <PetForm
        initialValues={currentDetails}
        onSubmit={handleSubmit}
        submitLabel="Save changes"
        isSubmitting={updatePet.isPending}
      />
    </>,
  )
}

export default EditPet
