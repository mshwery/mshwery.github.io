export const COFFEE_RING_FAVICONS = [
  '/favicons/ring-1.png',
  '/favicons/ring-2.png',
  '/favicons/ring-3.png',
  '/favicons/ring-4.png',
] as const

export const FAVICON_CANVAS_SIZE = 64

export interface CoffeeRingSelection {
  src: string
  angleDeg: number
}

export function isBrewRatioPath(pathname: string): boolean {
  return pathname === '/brew-ratio' || pathname.startsWith('/brew-ratio/')
}

export function pickRandomCoffeeRing(
  random: () => number = Math.random
): CoffeeRingSelection {
  const index = Math.min(
    COFFEE_RING_FAVICONS.length - 1,
    Math.max(0, Math.floor(random() * COFFEE_RING_FAVICONS.length))
  )
  const angleDeg = random() * 360
  return {
    src: COFFEE_RING_FAVICONS[index],
    angleDeg,
  }
}

export function renderRotatedFavicon(
  image: CanvasImageSource,
  angleDeg: number,
  doc: Document = document
): string | null {
  try {
    const canvas = doc.createElement('canvas')
    canvas.width = FAVICON_CANVAS_SIZE
    canvas.height = FAVICON_CANVAS_SIZE
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return null
    }

    const half = FAVICON_CANVAS_SIZE / 2
    ctx.clearRect(0, 0, FAVICON_CANVAS_SIZE, FAVICON_CANVAS_SIZE)
    ctx.translate(half, half)
    ctx.rotate((angleDeg * Math.PI) / 180)
    ctx.drawImage(
      image,
      -half,
      -half,
      FAVICON_CANVAS_SIZE,
      FAVICON_CANVAS_SIZE
    )

    const dataUrl = canvas.toDataURL('image/png')
    return dataUrl.startsWith('data:image/png') ? dataUrl : null
  } catch {
    return null
  }
}

export function loadRandomizedCoffeeRingFavicon(
  onReady: (dataUrl: string) => void,
  random: () => number = Math.random
): () => void {
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return () => {}
  }

  let cancelled = false
  const { src, angleDeg } = pickRandomCoffeeRing(random)
  const img = new Image()

  img.onload = () => {
    if (cancelled) return
    const dataUrl = renderRotatedFavicon(img, angleDeg)
    if (!cancelled && dataUrl) {
      onReady(dataUrl)
    }
  }

  img.onerror = () => {
    // Fall back silently to the static default coffee-ring favicon.
  }

  img.src = src

  return () => {
    cancelled = true
    img.onload = null
    img.onerror = null
  }
}
