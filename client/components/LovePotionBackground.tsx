import { motion, useReducedMotion } from 'motion/react'

const petBubbles = [
	{ emoji: '🐶', className: 'left-[6%] top-[28%] h-40 w-40 text-8xl', delay: 0 },
	{ emoji: '🐱', className: 'right-[6%] top-[30%] h-40 w-40 text-8xl', delay: 1.2 },
	{ emoji: '🐰', className: 'left-[16%] top-[68%] h-32 w-32 text-7xl', delay: 0.6 },
	{ emoji: '🦜', className: 'right-[16%] top-[66%] h-32 w-32 text-7xl', delay: 1.8 },
	{ emoji: '🐹', className: 'left-[23%] top-[14%] h-20 w-20 text-4xl opacity-75 blur-[1px]', delay: 0.9 },
	{ emoji: '🐢', className: 'right-[23%] top-[15%] h-20 w-20 text-4xl opacity-75 blur-[1px]', delay: 2.1 },
]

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

function LovePotionBackground() {
	const reduceMotion = useReducedMotion()

	function float(delay: number, distance = 14) {
		if (reduceMotion) return {}
		return {
			animate: { y: [0, -distance, 0] },
			transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' as const, delay },
		}
	}

	return (
		<div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
			<div className="absolute left-1/2 top-[35%] h-[620px] w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(244,114,182,0.55)_0%,rgba(236,72,153,0.25)_35%,transparent_70%)] blur-md" />
			<div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-violet-100/50 to-transparent" />

			{hearts.map((heart, index) => (
				<motion.span
					key={`heart-${index}`}
					className={`absolute drop-shadow-[0_0_10px_rgba(249,168,212,0.95)] ${heart.className}`}
					{...float(heart.delay, 10)}
				>
					{heart.emoji}
				</motion.span>
			))}

			{petBubbles.map((pet, index) => (
				<motion.div
					key={`pet-${index}`}
					className={`${bubbleStyle} ${pet.className}`}
					{...float(pet.delay)}
				>
					<span className="drop-shadow-[0_8px_6px_rgba(30,5,56,0.45)]">{pet.emoji}</span>
				</motion.div>
			))}

			{potionSides.map((side) => (
				<div key={side} className={`absolute bottom-[4%] h-40 w-28 ${side}`}>
					{!reduceMotion &&
						[0, 1, 2, 3].map((i) => (
							<motion.span
								key={i}
								className="absolute left-[44px] top-0 text-xl drop-shadow-[0_0_8px_#f9a8d4]"
								animate={{ y: [0, -240], opacity: [1, 0] }}
								transition={{ duration: 3, repeat: Infinity, delay: i * 0.75, ease: 'easeOut' }}
							>
								💕
							</motion.span>
						))}

					<div className="absolute left-[34px] top-[-14px] h-[18px] w-[42px] rounded-md bg-pink-300 shadow-[0_0_10px_#f472b6]" />
					<div className="absolute left-[38px] top-0 h-10 w-[34px] rounded-t-md border-2 border-b-0 border-white/70 bg-white/30" />
					<div className="absolute left-0 top-9 flex h-[114px] w-28 items-center justify-center rounded-full border-[3px] border-white/80 bg-[linear-gradient(to_top,#ec4899_0%,#db2777_30%,#c026d3_55%,rgba(255,255,255,0.12)_56%)] shadow-[0_0_35px_rgba(244,114,182,0.95),inset_-8px_-10px_20px_rgba(88,28,135,0.5)]">
						<span className="mt-6 text-3xl">💗</span>
					</div>
				</div>
			))}
		</div>
	)
}

export default LovePotionBackground
