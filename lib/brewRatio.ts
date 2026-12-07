import convertUnits from 'convert-units'

export type Unit = 'g' | 'Tbs' | 'oz' | 'fl-oz' | 'cup'
export type BeanUnit = Exclude<Unit, 'fl-oz' | 'cup'>
export type WaterUnit = Exclude<Unit, 'Tbs' | 'oz'>

export const BEAN_UNITS: readonly BeanUnit[] = ['g', 'Tbs', 'oz']
export const WATER_UNITS: readonly WaterUnit[] = ['g', 'fl-oz', 'cup']

export const UNIT_LABELS: Record<Unit, string> = {
  g: 'g',
  Tbs: 'tbsp',
  oz: 'oz',
  cup: 'cups',
  'fl-oz': 'fl oz',
}

export const RATIOS = ['1:15', '1:16', '1:17', '1:18'] as const
export type RatioOption = (typeof RATIOS)[number]

export const DEFAULT_RATIO: RatioOption = '1:17'
export const DEFAULT_BEANS_GRAMS = 30

export type PresetId =
  | 'v60'
  | 'aeropress'
  | 'chemex'
  | 'french-press'
  | 'iced-pour-over'

export interface BrewPreset {
  id: PresetId
  label: string
  ratio: RatioOption
  beansGrams: number
}

export const BREW_PRESETS: readonly BrewPreset[] = [
  { id: 'v60', label: 'V60', ratio: '1:16', beansGrams: 15 },
  { id: 'aeropress', label: 'AeroPress', ratio: '1:15', beansGrams: 15 },
  { id: 'chemex', label: 'Chemex', ratio: '1:17', beansGrams: 40 },
  { id: 'french-press', label: 'French Press', ratio: '1:15', beansGrams: 30 },
  { id: 'iced-pour-over', label: 'Iced Pour-Over', ratio: '1:15', beansGrams: 20 },
]

export interface RecipeState {
  ratio: RatioOption
  beanAmount: number | null
  waterAmount: number | null
  beanUnit: BeanUnit
  waterUnit: WaterUnit
  activePreset: PresetId | null
}

const MAX_RECIPE_AMOUNT = 1_000_000
const MASS_UNITS = convertUnits().possibilities('mass')

export function getNextUnit<T extends Unit>(
  array: readonly T[],
  currentItem: T
): T {
  const nextIndex = array.findIndex((unit) => unit === currentItem) + 1
  const maxIndex = array.length - 1
  const index = nextIndex > maxIndex ? 0 : nextIndex
  return array[index]
}

/**
 * Convert an amount from one unit to another.
 * Handles rough conversion from mass to volume and back, based on the `type`.
 */
export function convertAmount(
  amount: number,
  from: Unit,
  to: Unit,
  type: 'water' | 'beans'
): number {
  if (from === to) {
    return amount
  }

  const newAmount = convertUnits(amount).from(from)
  if (newAmount.possibilities().includes(to)) {
    return newAmount.to(to)
  }

  const fromMass = MASS_UNITS.includes(from)
  let anchorUnit: Parameters<ReturnType<typeof convertUnits>['to']>[0]
  let anchor: number

  if (type === 'water') {
    // Water is roughly 1 gram per 1 ml.
    anchor = newAmount.to(fromMass ? 'g' : 'ml')
    anchorUnit = fromMass ? 'ml' : 'g'
  } else {
    // Coffee is roughly 4-7 grams per Tbs; assume 5g for simplicity.
    anchor = newAmount.to(fromMass ? 'g' : 'Tbs')
    anchor = fromMass ? anchor / 5 : anchor * 5
    anchorUnit = fromMass ? 'Tbs' : 'g'
  }

  return convertUnits(anchor).from(anchorUnit).to(to)
}

export function parseRatio(ratio: string): number {
  const [, multiplier] = ratio.split(':')
  return Number(multiplier)
}

export const DEFAULT_WATER_GRAMS =
  DEFAULT_BEANS_GRAMS * parseRatio(DEFAULT_RATIO)

export function calculateWaterFromBeans(
  beanAmount: number,
  beanUnit: BeanUnit,
  waterUnit: WaterUnit,
  ratio: RatioOption
): number {
  const multiplier = parseRatio(ratio)
  const gramsOfBeans = convertAmount(beanAmount, beanUnit, 'g', 'beans')
  const gramsOfWater = Math.round(gramsOfBeans * multiplier)
  return convertAmount(gramsOfWater, 'g', waterUnit, 'water')
}

export function calculateBeansFromWater(
  waterAmount: number,
  waterUnit: WaterUnit,
  beanUnit: BeanUnit,
  ratio: RatioOption
): number {
  const multiplier = parseRatio(ratio)
  const gramsOfWater = convertAmount(waterAmount, waterUnit, 'g', 'water')
  const gramsOfBeans = Math.round(gramsOfWater / multiplier)
  return convertAmount(gramsOfBeans, 'g', beanUnit, 'beans')
}

export function formatAmount(amount: number | null): string {
  if (amount === null || !Number.isFinite(amount)) {
    return ''
  }
  return String(Number(amount.toFixed(2)))
}

export function getPresetById(id: string | null | undefined): BrewPreset | null {
  if (!id) {
    return null
  }
  const normalized = id.trim().toLowerCase()
  return BREW_PRESETS.find((preset) => preset.id === normalized) ?? null
}

export function buildPresetRecipe(
  preset: BrewPreset,
  beanUnit: BeanUnit = 'g',
  waterUnit: WaterUnit = 'g'
): RecipeState {
  const beanAmount = convertAmount(preset.beansGrams, 'g', beanUnit, 'beans')
  const waterGrams = preset.beansGrams * parseRatio(preset.ratio)
  const waterAmount = convertAmount(waterGrams, 'g', waterUnit, 'water')

  return {
    ratio: preset.ratio,
    beanAmount,
    waterAmount,
    beanUnit,
    waterUnit,
    activePreset: preset.id,
  }
}

export function getDefaultRecipeState(): RecipeState {
  return {
    ratio: DEFAULT_RATIO,
    beanAmount: DEFAULT_BEANS_GRAMS,
    waterAmount: DEFAULT_WATER_GRAMS,
    beanUnit: 'g',
    waterUnit: 'g',
    activePreset: null,
  }
}

function parseRatioParam(value: string | null): RatioOption | null {
  if (!value) {
    return null
  }
  const trimmed = value.trim()
  const normalized = trimmed.includes(':') ? trimmed : `1:${trimmed}`
  return (RATIOS as readonly string[]).includes(normalized)
    ? (normalized as RatioOption)
    : null
}

function parseBeanUnitParam(value: string | null): BeanUnit | null {
  if (!value) {
    return null
  }
  switch (value.trim().toLowerCase()) {
    case 'g':
      return 'g'
    case 'tbs':
    case 'tbsp':
      return 'Tbs'
    case 'oz':
      return 'oz'
    default:
      return null
  }
}

function parseWaterUnitParam(value: string | null): WaterUnit | null {
  if (!value) {
    return null
  }
  switch (value.trim().toLowerCase()) {
    case 'g':
      return 'g'
    case 'fl-oz':
    case 'floz':
      return 'fl-oz'
    case 'cup':
    case 'cups':
      return 'cup'
    default:
      return null
  }
}

function parsePositiveAmountParam(value: string | null): number | null {
  if (!value || value.trim() === '') {
    return null
  }
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > MAX_RECIPE_AMOUNT) {
    return null
  }
  return parsed
}

function beanUnitToParam(unit: BeanUnit): string {
  switch (unit) {
    case 'g':
      return 'g'
    case 'Tbs':
      return 'tbsp'
    case 'oz':
      return 'oz'
    default: {
      const exhaustiveCheck: never = unit
      return exhaustiveCheck
    }
  }
}

function matchesPresetRecipe(
  preset: BrewPreset,
  ratio: RatioOption,
  beanAmount: number,
  waterAmount: number,
  beanUnit: BeanUnit,
  waterUnit: WaterUnit
): boolean {
  if (ratio !== preset.ratio) {
    return false
  }
  const beansGrams = convertAmount(beanAmount, beanUnit, 'g', 'beans')
  const waterGrams = convertAmount(waterAmount, waterUnit, 'g', 'water')
  const expectedWaterGrams = preset.beansGrams * parseRatio(preset.ratio)
  return (
    Math.abs(beansGrams - preset.beansGrams) <= 0.5 &&
    Math.abs(waterGrams - expectedWaterGrams) <= 1.5
  )
}

/**
 * Parse recipe state from a URL search string (with or without leading `?`).
 * Returns `null` when no valid recipe parameters are present.
 */
export function parseRecipeFromSearch(search: string): RecipeState | null {
  const params = new URLSearchParams(search)
  const preset = getPresetById(params.get('preset'))
  const explicitRatio = parseRatioParam(params.get('ratio'))
  const explicitBeans = parsePositiveAmountParam(params.get('beans'))
  const explicitWater = parsePositiveAmountParam(params.get('water'))
  const explicitBeanUnit = parseBeanUnitParam(
    params.get('bu') ?? params.get('beanUnit')
  )
  const explicitWaterUnit = parseWaterUnitParam(
    params.get('wu') ?? params.get('waterUnit')
  )

  const hasAnyValidParam =
    preset !== null ||
    explicitRatio !== null ||
    explicitBeans !== null ||
    explicitWater !== null ||
    explicitBeanUnit !== null ||
    explicitWaterUnit !== null

  if (!hasAnyValidParam) {
    return null
  }

  const beanUnit: BeanUnit = explicitBeanUnit ?? 'g'
  const waterUnit: WaterUnit = explicitWaterUnit ?? 'g'
  const ratio: RatioOption = explicitRatio ?? preset?.ratio ?? DEFAULT_RATIO

  let beanAmount: number
  let waterAmount: number

  if (explicitBeans !== null && explicitWater !== null) {
    beanAmount = explicitBeans
    waterAmount = explicitWater
  } else if (explicitBeans !== null) {
    beanAmount = explicitBeans
    waterAmount = calculateWaterFromBeans(
      explicitBeans,
      beanUnit,
      waterUnit,
      ratio
    )
  } else if (explicitWater !== null) {
    waterAmount = explicitWater
    beanAmount = calculateBeansFromWater(
      explicitWater,
      waterUnit,
      beanUnit,
      ratio
    )
  } else if (preset !== null) {
    beanAmount = convertAmount(preset.beansGrams, 'g', beanUnit, 'beans')
    waterAmount = convertAmount(
      preset.beansGrams * parseRatio(ratio),
      'g',
      waterUnit,
      'water'
    )
  } else {
    beanAmount = convertAmount(DEFAULT_BEANS_GRAMS, 'g', beanUnit, 'beans')
    waterAmount = calculateWaterFromBeans(
      beanAmount,
      beanUnit,
      waterUnit,
      ratio
    )
  }

  const activePreset =
    preset !== null &&
    matchesPresetRecipe(
      preset,
      ratio,
      beanAmount,
      waterAmount,
      beanUnit,
      waterUnit
    )
      ? preset.id
      : null

  return {
    ratio,
    beanAmount,
    waterAmount,
    beanUnit,
    waterUnit,
    activePreset,
  }
}

/**
 * Serialize recipe state into a clean URL query string (without leading `?`).
 */
export function serializeRecipeToSearch(state: RecipeState): string {
  const params = new URLSearchParams()

  if (state.activePreset) {
    params.set('preset', state.activePreset)
  }

  params.set('ratio', String(parseRatio(state.ratio)))

  if (state.beanAmount !== null && Number.isFinite(state.beanAmount)) {
    params.set('beans', formatAmount(state.beanAmount))
  }

  if (state.waterAmount !== null && Number.isFinite(state.waterAmount)) {
    params.set('water', formatAmount(state.waterAmount))
  }

  if (state.beanUnit !== 'g') {
    params.set('bu', beanUnitToParam(state.beanUnit))
  }

  if (state.waterUnit !== 'g') {
    params.set('wu', state.waterUnit)
  }

  return params.toString()
}

export function formatElapsedTime(elapsedMs: number): string {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) {
    return '00:00'
  }
  const totalSeconds = Math.floor(elapsedMs / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
