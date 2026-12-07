import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  COFFEE_RING_FAVICONS,
  FAVICON_CANVAS_SIZE,
  isBrewRatioPath,
  loadRandomizedCoffeeRingFavicon,
  pickRandomCoffeeRing,
  renderRotatedFavicon,
} from '../lib/coffeeRingFavicon'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('coffeeRingFavicon', () => {
  it('identifies /brew-ratio routes accurately', () => {
    expect(isBrewRatioPath('/brew-ratio')).toBe(true)
    expect(isBrewRatioPath('/brew-ratio/')).toBe(true)
    expect(isBrewRatioPath('/brew-ratio/privacy-policy')).toBe(true)

    expect(isBrewRatioPath('/')).toBe(false)
    expect(isBrewRatioPath('/404')).toBe(false)
    expect(isBrewRatioPath('/brew-ratio-notes')).toBe(false)
  })

  it('picks a valid ring asset and rotation angle across the random range', () => {
    const seqLow = [0, 0]
    let i = 0
    expect(pickRandomCoffeeRing(() => seqLow[i++])).toEqual({
      src: COFFEE_RING_FAVICONS[0],
      angleDeg: 0,
    })

    const seqMid = [0.5, 0.25]
    i = 0
    expect(pickRandomCoffeeRing(() => seqMid[i++])).toEqual({
      src: COFFEE_RING_FAVICONS[2],
      angleDeg: 90,
    })

    const seqHigh = [0.9999, 0.75]
    i = 0
    expect(pickRandomCoffeeRing(() => seqHigh[i++])).toEqual({
      src: COFFEE_RING_FAVICONS[3],
      angleDeg: 270,
    })
  })

  it('renders a rotated 64x64 PNG data URL when canvas 2d is available', () => {
    const clearRect = vi.fn()
    const translate = vi.fn()
    const rotate = vi.fn()
    const drawImage = vi.fn()
    const toDataURL = vi.fn(() => 'data:image/png;base64,abc123')

    const fakeCanvas = {
      width: 0,
      height: 0,
      getContext: vi.fn(() => ({
        clearRect,
        translate,
        rotate,
        drawImage,
      })),
      toDataURL,
    } as unknown as HTMLCanvasElement

    const fakeDoc = {
      createElement: vi.fn(() => fakeCanvas),
    } as unknown as Document

    const fakeImage = {} as CanvasImageSource
    const result = renderRotatedFavicon(fakeImage, 90, fakeDoc)

    expect(result).toBe('data:image/png;base64,abc123')
    expect(fakeCanvas.width).toBe(FAVICON_CANVAS_SIZE)
    expect(fakeCanvas.height).toBe(FAVICON_CANVAS_SIZE)
    expect(translate).toHaveBeenCalledWith(32, 32)
    expect(rotate).toHaveBeenCalledWith(Math.PI / 2)
    expect(drawImage).toHaveBeenCalledWith(fakeImage, -32, -32, 64, 64)
  })

  it('returns null gracefully when canvas 2d context is unavailable or throws', () => {
    const fakeDocNoCtx = {
      createElement: vi.fn(() => ({
        width: 0,
        height: 0,
        getContext: () => null,
      })),
    } as unknown as Document

    expect(renderRotatedFavicon({} as CanvasImageSource, 45, fakeDocNoCtx)).toBeNull()

    const fakeDocThrows = {
      createElement: vi.fn(() => {
        throw new Error('canvas blocked')
      }),
    } as unknown as Document

    expect(renderRotatedFavicon({} as CanvasImageSource, 45, fakeDocThrows)).toBeNull()
  })

  it('falls back silently on image error and supports cancellation', () => {
    const instances: Array<{
      src: string
      onload: (() => void) | null
      onerror: (() => void) | null
    }> = []

    class MockImage {
      src = ''
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      constructor() {
        instances.push(this)
      }
    }

    vi.stubGlobal('Image', MockImage)

    const onReady = vi.fn()
    const cancel = loadRandomizedCoffeeRingFavicon(onReady, () => 0.1)

    expect(instances).toHaveLength(1)
    expect(instances[0].src).toBe('/favicons/ring-1.png')

    instances[0].onerror?.()
    expect(onReady).not.toHaveBeenCalled()

    cancel()
    expect(instances[0].onload).toBeNull()
    expect(instances[0].onerror).toBeNull()
  })
})
