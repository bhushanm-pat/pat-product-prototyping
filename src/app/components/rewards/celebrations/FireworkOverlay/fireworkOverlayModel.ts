const AUTO_DISMISS_BUFFER_MS = 1500

type RngFunction = () => number

export interface FireworkParticle {
  hue: number
  x: number
  y: number
}

export interface FireworkImageParticle {
  delay: number
  id: number
  imageIndex: number
  rotation: number
  scale: number
  x: number
  y: number
}

export interface FireworkBurst {
  delay: number
  id: number
  imageParticles: FireworkImageParticle[]
  particlesAfter: FireworkParticle[]
  particlesBefore: FireworkParticle[]
  posX: number
  posY: number
}

/**
 * Creates multiple firework bursts with random positions and staggered timing.
 */
export function createFireworkBursts(
  burstCount: number,
  particlesPerBurst: number,
  spreadWidth: number,
  spreadHeight: number,
  imageCount: number,
  rng: RngFunction = Math.random,
): FireworkBurst[] {
  return Array.from({ length: burstCount }, (_, i) => ({
    id: i,
    posX: 15 + rng() * 70,
    posY: 10 + rng() * 50,
    delay: i * 0.3 + rng() * 0.2,
    particlesBefore: createFireworkParticles(particlesPerBurst, spreadWidth, spreadHeight, rng),
    particlesAfter: createFireworkParticles(particlesPerBurst, spreadWidth, spreadHeight, rng),
    imageParticles: createFireworkImageParticles(particlesPerBurst, spreadWidth, spreadHeight, imageCount, rng),
  }))
}

/** Create stable-but-distinct bursts for one activation count. */
export function createFireworkBurstsForTrigger(
  triggerCount: number,
  burstCount: number,
  particlesPerBurst: number,
  spreadWidth: number,
  spreadHeight: number,
  imageCount: number,
): FireworkBurst[] {
  return createFireworkBursts(
    burstCount,
    particlesPerBurst,
    spreadWidth,
    spreadHeight,
    imageCount,
    createSeededRng(triggerCount),
  )
}

/**
 * Converts particles into the box-shadow CSS used by dot fireworks.
 */
export function particlesToBoxShadow(particles: readonly FireworkParticle[]): string {
  return particles.map((particle) => particleToShadowEntry(particle)).join(', ')
}

/**
 * Creates the pre-explosion box-shadow at the origin.
 */
export function createInitialFireworkShadow(count: number): string {
  return Array.from({ length: count }, () => '0 0 oklch(100% 0 0)').join(', ')
}

/**
 * Computes auto-dismiss duration for one active firework config.
 */
export function getFireworkTotalDuration(burstCount: number, duration: number): number {
  const maxBurstDelay = burstCount * 0.3 + 0.2
  return (duration * 1.25 + maxBurstDelay) * 1000 + AUTO_DISMISS_BUFFER_MS
}

function createFireworkParticles(count: number, width: number, height: number, rng: RngFunction): FireworkParticle[] {
  return Array.from({ length: count }, () => ({
    x: rng() * width - width / 2,
    y: rng() * height - height / 1.2,
    hue: rng() * 360,
  }))
}

function createSeededRng(seed: number): RngFunction {
  let state = Math.trunc(seed) || 1
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0x100000000
  }
}

function createFireworkImageParticles(
  count: number,
  width: number,
  height: number,
  imageCount: number,
  rng: RngFunction,
): FireworkImageParticle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: rng() * width - width / 2,
    y: rng() * height - height / 1.2,
    rotation: rng() * 720 - 360,
    scale: 0.5 + rng() * 0.8,
    imageIndex: imageCount > 0 ? Math.floor(rng() * imageCount) : 0,
    delay: rng() * 0.3,
  }))
}

function particleToShadowEntry(particle: FireworkParticle): string {
  return `${String(particle.x)}px ${String(particle.y)}px oklch(70% 0.25 ${String(particle.hue)})`
}
