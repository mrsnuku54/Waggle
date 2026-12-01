import { useCallback, useEffect, useRef, useState } from 'react'
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from 'react'
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'motion/react'
import type { PanInfo } from 'motion/react'
import { Pet } from '../../models/pets'

interface Props {
  pet: Pet
  // Leave this out for a display-only card (no dragging, stamps or arrow keys)
  onSwipe?: (liked: boolean) => void
}

const SWIPE_DISTANCE = 120 // px you must drag before it counts as a swipe
const SWIPE_SPEED = 500 // px/second for a quick flick
const MAX_TILT = 12 // degrees

// Both sides of the card share this look
const faceStyles =
  'absolute inset-0 overflow-hidden rounded-2xl border-4 border-amber-300 bg-amber-50 ' +
  '[backface-visibility:hidden]'

function show(value: string | number | null | undefined) {
  return value === null || value === undefined || value === ''
    ? 'Not given'
    : value
}

function BrowseCard({ pet, onSwipe }: Props) {
  const swipeable = Boolean(onSwipe)
  const [flipped, setFlipped] = useState(false)
  const reduceMotion = useReducedMotion()

  const leaving = useRef(false) // card is already flying off
  const dragging = useRef(false) // pointer is mid-drag
  const justDragged = useRef(false) // stops a drag counting as a click

  // Swipe: x is how far the card has been dragged
  const x = useMotionValue(0)
  const swipeRotate = useTransform(x, [-200, 200], [-12, 12])
  const likeOpacity = useTransform(x, [20, SWIPE_DISTANCE], [0, 1])
  const passOpacity = useTransform(x, [-SWIPE_DISTANCE, -20], [1, 0])

  // Tilt: follows the mouse, smoothed with a spring
  const tiltX = useMotionValue(0)
  const tiltY = useMotionValue(0)
  const rotateX = useSpring(tiltX, { stiffness: 200, damping: 20 })
  const rotateY = useSpring(tiltY, { stiffness: 200, damping: 20 })

  const flyOff = useCallback(
    (liked: boolean) => {
      if (!onSwipe || leaving.current) return
      leaving.current = true
      animate(x, liked ? 700 : -700, {
        duration: reduceMotion ? 0 : 0.3,
        ease: 'easeIn',
        onComplete: () => onSwipe(liked),
      })
    },
    [onSwipe, reduceMotion, x],
  )

  // Arrow keys: right = like, left = pass (only on swipeable cards)
  useEffect(() => {
    if (!swipeable) return

    function handleKey(e: KeyboardEvent) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      const target = e.target as HTMLElement
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
      if (target.isContentEditable) return
      e.preventDefault()
      flyOff(e.key === 'ArrowRight')
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [swipeable, flyOff])

  function handleDragEnd(_: unknown, info: PanInfo) {
    dragging.current = false
    setTimeout(() => {
      justDragged.current = false
    }, 0)

    const { offset, velocity } = info
    if (
      offset.x > SWIPE_DISTANCE ||
      (offset.x > 40 && velocity.x > SWIPE_SPEED)
    ) {
      flyOff(true)
    } else if (
      offset.x < -SWIPE_DISTANCE ||
      (offset.x < -40 && velocity.x < -SWIPE_SPEED)
    ) {
      flyOff(false)
    } else {
      animate(x, 0, { type: 'spring', stiffness: 400, damping: 30 })
    }
  }

  function handlePointerMove(e: ReactPointerEvent<HTMLDivElement>) {
    if (reduceMotion || dragging.current || e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - box.left) / box.width - 0.5 // -0.5 to 0.5
    const py = (e.clientY - box.top) / box.height - 0.5
    tiltY.set(px * MAX_TILT * 2)
    tiltX.set(-py * MAX_TILT * 2)
  }

  function resetTilt() {
    tiltX.set(0)
    tiltY.set(0)
  }

  function handleClick() {
    if (justDragged.current) return
    setFlipped((f) => !f)
  }

  function handleKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setFlipped((f) => !f)
    }
  }

  const details = [
    ['Breed', pet.breed],
    ['Age', pet.age],
    ['Size', pet.size],
    ['Bio', pet.bio],
    ['Likes', pet.likes],
    ['Dislikes', pet.dislikes],
  ] as const

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      aria-label={`${pet.name}. Press Enter to flip the card.`}
      className={`relative mx-auto aspect-[5/7] w-64 max-w-[80vw] select-none rounded-2xl outline-none focus-visible:ring-4 focus-visible:ring-sky-400 ${
        swipeable
          ? 'cursor-grab touch-pan-y active:cursor-grabbing'
          : 'cursor-pointer'
      }`}
      style={{ x, rotate: swipeRotate }}
      drag={swipeable ? 'x' : false}
      dragMomentum={false}
      onDragStart={() => {
        dragging.current = true
        justDragged.current = true
        resetTilt()
      }}
      onDragEnd={handleDragEnd}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
    >
      {/* Glow sits behind the card, so it never flips or tilts */}
      <div
        aria-hidden="true"
        className="pet-card-glow pointer-events-none absolute inset-0 rounded-2xl"
      />

      {/* Tilt layer */}
      <motion.div
        className="h-full w-full [transform-style:preserve-3d]"
        style={{ rotateX, rotateY, transformPerspective: 900 }}
      >
        {/* Flip layer */}
        <motion.div
          className="h-full w-full [transform-style:preserve-3d]"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.6, ease: 'easeInOut' }}
        >
          {/* FRONT */}
          <div className={`${faceStyles} p-2`} aria-hidden={flipped}>
            <div className="relative h-full w-full overflow-hidden rounded-xl">
              <img
                src={pet.photo_url}
                alt={pet.name}
                draggable={false}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-0 top-0 rounded-br-2xl bg-amber-300 px-3 py-1.5 text-lg font-bold uppercase tracking-wide text-slate-900">
                {pet.name}
              </span>
              <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/50 px-3 py-1 text-xs text-white">
                Click to flip
              </span>
            </div>
          </div>

          {/* BACK */}
          <div
            className={`${faceStyles} flex flex-col gap-2 p-4 [transform:rotateY(180deg)]`}
            aria-hidden={!flipped}
          >
            <h2 className="shrink-0 border-b-2 border-amber-300 pb-2 text-xl font-bold uppercase tracking-wide text-slate-900">
              {pet.name}
            </h2>
            <dl className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
              {details.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs font-bold uppercase tracking-wide text-amber-700">
                    {label}
                  </dt>
                  <dd className="text-sm text-slate-800">{show(value)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </motion.div>
      </motion.div>

      {/* LIKE / PASS stamps (swipeable cards only) */}
      {swipeable && (
        <>
          <motion.span
            aria-hidden="true"
            style={{ opacity: likeOpacity }}
            className="pointer-events-none absolute left-3 top-14 z-10 -rotate-12 rounded-md border-4 border-emerald-400 bg-white/70 px-2 py-1 text-2xl font-bold tracking-widest text-emerald-500"
          >
            LIKE
          </motion.span>
          <motion.span
            aria-hidden="true"
            style={{ opacity: passOpacity }}
            className="pointer-events-none absolute right-3 top-14 z-10 rotate-12 rounded-md border-4 border-rose-400 bg-white/70 px-2 py-1 text-2xl font-bold tracking-widest text-rose-500"
          >
            PASS
          </motion.span>
        </>
      )}
    </motion.div>
  )
}

export default BrowseCard
