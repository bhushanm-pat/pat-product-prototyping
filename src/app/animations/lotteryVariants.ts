import { Variants } from 'motion/react'

export const dialogVariants: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { type: 'spring', duration: 0.5 } },
  exit: { opacity: 0, scale: 0.9, transition: { duration: 0.3 } },
}

export const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
  exit: { opacity: 0 },
}

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 25 } },
}

export const cardFlipVariants: Variants = {
  initial: { rotateY: 180, opacity: 0 },
  flip: {
    rotateY: 0,
    opacity: 1,
    transition: {
      duration: 0.8,
      type: 'spring',
      bounce: 0.25,
    },
  },
}

export const spotlightVariants: Variants = {
  initial: { opacity: 0, rotate: 0 },
  animate: {
    opacity: [0.5, 0.8, 0.5],
    rotate: 360,
    transition: {
      opacity: { repeat: Infinity, duration: 3, ease: 'easeInOut' },
      rotate: { repeat: Infinity, duration: 10, ease: 'linear' },
    },
  },
}

export const confettiVariants: Variants = {
  initial: { y: 0, opacity: 1 },
  animate: {
    y: 500,
    opacity: 0,
    transition: {
      duration: 2.5,
      ease: 'easeIn',
    },
  },
}

export const pulseVariants: Variants = {
  idle: { scale: 1 },
  pulse: {
    scale: [1, 1.05, 1],
    transition: {
      repeat: Infinity,
      duration: 2,
      ease: 'easeInOut',
    },
  },
}

export const countUpVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0, 0, 0.58, 1] },
  },
}
