import { motion, useReducedMotion } from 'motion/react'

// Pets floating in glassy 3D bubbles: big ones in front, small blurred ones behind
const petBubbles = [
  { emoji: '🐶', className: 'left-[6%] top-[28%] h-40 w-40 text-8xl', delay: 0 },
  { emoji: '🐱', className: 'right-[6%] top-[30%] h-40 w-40 text-8xl', delay: 1.2 },
  { emoji: '🐰', className: 'left-[16%] top-[68%] h-32 w-32 text-7xl', delay: 0.6 },
  { emoji: '🦜', className: 'right-[16%] top-[66%] h-32 w-32 text-7xl', delay: 1.8 },
  { emoji: '🐹', className: 'left-[23%] top-[14%] h-20 w-20 text-4xl opacity-75 blur-[1px]', delay: 0.9 },
  { emoji: '🐢', className: 'right-[23%] top-[15%] h-20 w-20 text-4xl opacity-75 blur-[1px]', delay: 2.1 },
]

// Floating hearts and sparkles around the page
const hearts = [
  { emoji: '💗', className: 'left-[32%] top-[30%] text-3xl', delay: 0 },
  { emoji: '💜', className: 'right-[32%] top-[32%] text-2xl', delay: 0.8 },
  { emoji: '💖', className: 'left-[29%] top-[64%] text-2xl', delay: 1.6 },
  { emoji: '💗', className: 'right-[29%] top-[66%] text-3xl', delay: 2.4 },
  { emoji: '💜', className: 'left-[10%] top-[18%] text-2xl', delay: 1.1 },
  { emoji: '💖', className: 'right-[10%] top-[19%] text-2xl', delay: 0.4 },
  { emoji: '✦', className: 'left-[19%] top-[24%] text-2xl text-white', delay: 0.2 },
  { emoji: '✦', className: 'right-[20%] top-[25%] text-2xl text-white', delay: 1.4 },
]

const potionSides = ['left-[3%]', 'right-[3%]']

const bubbleStyle =
  'absolute flex items-center justify-center rounded-full border-2 border-white/60 ' +
  'bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.95)_0%,rgba(255,255,255,0.35)_18%,rgba(233,213,255,0.18)_45%,rgba(168,85,247,0.25)_75%,rgba(126,34,206,0.45)_100%)] ' +
  'shadow-[0_0_30px_rgba(233,213,255,0.9),inset_-10px_-14px_30px_rgba(88,28,135,0.45)]'

interface Props {
  // Which layer the background sits on (default: behind the page content)
  layerClass?: string
}

function LovePotionBackground({ layerClass = '-z-10' }: Props) {
  const reduceMotion = useReducedMotion()

  // 3D float: drifts side to side, bobs up and down, turns, and zooms in and out
  function float(delay: number, distance = 14, turn = 18) {
    if (reduceMotion) return {}
    return {
      animate: {
        x: [0, 10, 0, -10, 0],
        y: [0, -distance, 0, distance / 2, 0],
        rotateY: [0, turn, 0, -turn, 0],
        scale: [1, 1.07, 1, 0.95, 1],
      },
      transition: { duration: 6, repeat: Infinity, ease: 'easeInOut' as const, delay },
    }
  }

  return (
      <div aria-hidden="true" className={`pointer-events-none fixed inset-0 overflow-hidden ${layerClass}`}>
      {hearts.map((heart, index) => (
        <motion.span
          key={`heart-${index}`}
          className={`absolute drop-shadow-[0_0_10px_rgba(249,168,212,0.95)] ${heart.className}`}
          {...float(heart.delay, 10, 0)}
        >
          {heart.emoji}
        </motion.span>
      ))}

      {petBubbles.map((pet, index) => (
        <motion.div
          key={`pet-${index}`}
          className={`${bubbleStyle} ${pet.className}`}
          style={{ transformPerspective: 600 }}
          {...float(pet.delay)}
        >
          <span className="drop-shadow-[0_8px_6px_rgba(30,5,56,0.45)]">{pet.emoji}</span>
        </motion.div>
      ))}

      {potionSides.map((side) => (
        <motion.div
          key={side}
          className={`absolute bottom-[4%] h-40 w-28 origin-bottom ${side}`}
          animate={reduceMotion ? undefined : { rotate: [-5, 5, -5] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Little hearts bubbling up out of the potion, wiggling and growing */}
          {!reduceMotion &&
            [0, 1, 2, 3].map((i) => (
              <motion.span
                key={i}
                className="absolute left-[44px] top-0 text-xl drop-shadow-[0_0_8px_#f9a8d4]"
                animate={{ y: [0, -240], x: [0, 8, -8, 0], scale: [0.8, 1.3], opacity: [1, 0] }}
                transition={{ duration: 3, repeat: Infinity, delay: i * 0.75, ease: 'easeOut' }}
              >
                💕
              </motion.span>
            ))}

          {/* Cork */}
          <div className="absolute left-[34px] top-[-14px] h-[18px] w-[42px] rounded-md bg-pink-300 shadow-[0_0_10px_#f472b6]" />
          {/* Neck */}
          <div className="absolute left-[38px] top-0 h-10 w-[34px] rounded-t-md border-2 border-b-0 border-white/70 bg-white/30" />
          {/* Bottle with pink potion */}
          <div className="absolute left-0 top-9 flex h-[114px] w-28 items-center justify-center rounded-full border-[3px] border-white/80 bg-[linear-gradient(to_top,#ec4899_0%,#db2777_30%,#c026d3_55%,rgba(255,255,255,0.12)_56%)] shadow-[0_0_35px_rgba(244,114,182,0.95),inset_-8px_-10px_20px_rgba(88,28,135,0.5)]">
            <span className="mt-6 text-3xl">💗</span>
          </div>
        </motion.div>
      ))}
    </div>
  )
}

export default LovePotionBackground