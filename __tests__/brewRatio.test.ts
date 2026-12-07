import { describe, expect, it } from 'vitest'
import {
  BEAN_UNITS,
  BREW_PRESETS,
  WATER_UNITS,
  buildPresetRecipe,
  calculateBeansFromWater,
  calculateWaterFromBeans,
  convertAmount,
  formatAmount,
  formatElapsedTime,
  getDefaultRecipeState,
  getNextUnit,
  getPresetById,
  parseRatio,
  parseRecipeFromSearch,
  serializeRecipeToSearch,
} from '../lib/brewRatio'

describe('brewRatio math and unit conversions', () => {
  it('parses ratio strings into numeric multipliers', () => {
    expect(parseRatio('1:15')).toBe(15)
    expect(parseRatio('1:16')).toBe(16)
    expect(parseRatio('1:17')).toBe(17)
    expect(parseRatio('1:18')).toBe(18)
  })

  it('cycles through bean and water units cleanly', () => {
    expect(getNextUnit(BEAN_UNITS, 'g')).toBe('Tbs')
    expect(getNextUnit(BEAN_UNITS, 'Tbs')).toBe('oz')
    expect(getNextUnit(BEAN_UNITS, 'oz')).toBe('g')

    expect(getNextUnit(WATER_UNITS, 'g')).toBe('fl-oz')
    expect(getNextUnit(WATER_UNITS, 'fl-oz')).toBe('cup')
    expect(getNextUnit(WATER_UNITS, 'cup')).toBe('g')
  })

  it('converts between mass and volume units for beans and water', () => {
    expect(convertAmount(30, 'g', 'g', 'beans')).toBe(30)
    expect(convertAmount(30, 'g', 'Tbs', 'beans')).toBeCloseTo(6, 5)
    expect(convertAmount(3, 'Tbs', 'g', 'beans')).toBeCloseTo(15, 5)
    expect(convertAmount(1, 'oz', 'g', 'beans')).toBeCloseTo(28.3495, 3)

    expect(convertAmount(240, 'g', 'g', 'water')).toBe(240)
    expect(convertAmount(240, 'g', 'fl-oz', 'water')).toBeCloseTo(8.115, 2)
    expect(convertAmount(1, 'cup', 'g', 'water')).toBeCloseTo(236.588, 2)
  })

  it('calculates water from beans and beans from water accurately', () => {
    expect(calculateWaterFromBeans(30, 'g', 'g', '1:17')).toBe(510)
    expect(calculateWaterFromBeans(15, 'g', 'g', '1:16')).toBe(240)
    expect(calculateBeansFromWater(340, 'g', 'g', '1:17')).toBe(20)
    expect(calculateBeansFromWater(500, 'g', 'g', '1:17')).toBe(29)

    // Cross-unit calculation: 1.5 tbsp = 7.5g * 17 = 127.5g -> rounds to 128g
    expect(calculateWaterFromBeans(1.5, 'Tbs', 'g', '1:17')).toBe(128)
    // 2.5 cups ~= 591.47g / 17 ~= 35g
    expect(calculateBeansFromWater(2.5, 'cup', 'g', '1:17')).toBe(35)
  })

  it('formats numbers cleanly up to 2 decimals without trailing zeroes', () => {
    expect(formatAmount(null)).toBe('')
    expect(formatAmount(Number.NaN)).toBe('')
    expect(formatAmount(Number.POSITIVE_INFINITY)).toBe('')
    expect(formatAmount(30)).toBe('30')
    expect(formatAmount(8.1154)).toBe('8.12')
    expect(formatAmount(1.5)).toBe('1.5')
    expect(formatAmount(1.0)).toBe('1')
  })
})

describe('brew-method presets', () => {
  it('defines sensible default recipes for all brew methods', () => {
    const byId = Object.fromEntries(
      BREW_PRESETS.map((preset) => [preset.id, buildPresetRecipe(preset)])
    )

    expect(byId.v60).toMatchObject({
      ratio: '1:16',
      beanAmount: 15,
      waterAmount: 240,
      activePreset: 'v60',
    })
    expect(byId.aeropress).toMatchObject({
      ratio: '1:15',
      beanAmount: 15,
      waterAmount: 225,
      activePreset: 'aeropress',
    })
    expect(byId.chemex).toMatchObject({
      ratio: '1:17',
      beanAmount: 40,
      waterAmount: 680,
      activePreset: 'chemex',
    })
    expect(byId['french-press']).toMatchObject({
      ratio: '1:15',
      beanAmount: 30,
      waterAmount: 450,
      activePreset: 'french-press',
    })
    expect(byId['iced-pour-over']).toMatchObject({
      ratio: '1:15',
      beanAmount: 20,
      waterAmount: 300,
      activePreset: 'iced-pour-over',
    })
  })

  it('converts preset weights into active display units', () => {
    const v60 = getPresetById('v60')
    expect(v60).not.toBeNull()
    const recipe = buildPresetRecipe(v60!, 'Tbs', 'fl-oz')

    expect(recipe.activePreset).toBe('v60')
    expect(recipe.ratio).toBe('1:16')
    expect(recipe.beanAmount).toBeCloseTo(3, 5)
    expect(recipe.waterAmount).toBeCloseTo(8.115, 2)
  })

  it('looks up presets case-insensitively and returns null for unknown ids', () => {
    expect(getPresetById('V60')?.id).toBe('v60')
    expect(getPresetById('  French-Press ')?.id).toBe('french-press')
    expect(getPresetById('espresso')).toBeNull()
    expect(getPresetById('')).toBeNull()
    expect(getPresetById(null)).toBeNull()
  })
})

describe('URL query parameter serialization and parsing', () => {
  it('returns null when search string has no recognized valid params', () => {
    expect(parseRecipeFromSearch('')).toBeNull()
    expect(parseRecipeFromSearch('?utm_source=twitter')).toBeNull()
    expect(parseRecipeFromSearch('?ratio=99&beans=-5&water=abc')).toBeNull()
  })

  it('round-trips a preset recipe cleanly', () => {
    const v60 = buildPresetRecipe(getPresetById('v60')!)
    const serialized = serializeRecipeToSearch(v60)
    expect(serialized).toBe('preset=v60&ratio=16&beans=15&water=240')

    const parsed = parseRecipeFromSearch(`?${serialized}`)
    expect(parsed).toEqual(v60)
  })

  it('round-trips custom recipes with non-gram units and rounded values', () => {
    const custom = {
      ratio: '1:17' as const,
      beanAmount: 29,
      waterAmount: 500,
      beanUnit: 'g' as const,
      waterUnit: 'g' as const,
      activePreset: null,
    }
    const serialized = serializeRecipeToSearch(custom)
    expect(serialized).toBe('ratio=17&beans=29&water=500')
    expect(parseRecipeFromSearch(serialized)).toEqual(custom)

    const altUnits = {
      ratio: '1:16' as const,
      beanAmount: 3,
      waterAmount: 8.12,
      beanUnit: 'Tbs' as const,
      waterUnit: 'fl-oz' as const,
      activePreset: null,
    }
    const serializedAlt = serializeRecipeToSearch(altUnits)
    expect(serializedAlt).toBe('ratio=16&beans=3&water=8.12&bu=tbsp&wu=fl-oz')
    expect(parseRecipeFromSearch(serializedAlt)).toEqual(altUnits)
  })

  it('accepts full 1:N ratio format and unit aliases', () => {
    const parsed = parseRecipeFromSearch(
      '?ratio=1:18&beans=2&beanUnit=oz&waterUnit=cups'
    )
    expect(parsed).not.toBeNull()
    expect(parsed?.ratio).toBe('1:18')
    expect(parsed?.beanUnit).toBe('oz')
    expect(parsed?.waterUnit).toBe('cup')
    expect(parsed?.beanAmount).toBe(2)
    expect(parsed?.waterAmount).toBeCloseTo(4.31, 1)
  })

  it('derives missing bean or water weight when only one is supplied', () => {
    const fromBeans = parseRecipeFromSearch('?ratio=16&beans=20')
    expect(fromBeans).toMatchObject({
      ratio: '1:16',
      beanAmount: 20,
      waterAmount: 320,
      activePreset: null,
    })

    const fromWater = parseRecipeFromSearch('?ratio=15&water=300')
    expect(fromWater).toMatchObject({
      ratio: '1:15',
      beanAmount: 20,
      waterAmount: 300,
      activePreset: null,
    })
  })

  it('hydrates preset-only URLs and clears preset when overridden with custom values', () => {
    const presetOnly = parseRecipeFromSearch('?preset=chemex')
    expect(presetOnly).toEqual({
      ratio: '1:17',
      beanAmount: 40,
      waterAmount: 680,
      beanUnit: 'g',
      waterUnit: 'g',
      activePreset: 'chemex',
    })

    const overridden = parseRecipeFromSearch('?preset=chemex&beans=25')
    expect(overridden).toEqual({
      ratio: '1:17',
      beanAmount: 25,
      waterAmount: 425,
      beanUnit: 'g',
      waterUnit: 'g',
      activePreset: null,
    })
  })

  it('serializes empty amounts safely without NaN', () => {
    const emptyState = {
      ...getDefaultRecipeState(),
      beanAmount: null,
      waterAmount: null,
    }
    expect(serializeRecipeToSearch(emptyState)).toBe('ratio=17')
  })

  it('rejects out-of-range or negative query values', () => {
    expect(parseRecipeFromSearch('?beans=999999999')).toBeNull()
    expect(parseRecipeFromSearch('?water=-10')).toBeNull()
  })
})

describe('formatElapsedTime', () => {
  it('formats milliseconds into MM:SS with zero padding', () => {
    expect(formatElapsedTime(0)).toBe('00:00')
    expect(formatElapsedTime(-1000)).toBe('00:00')
    expect(formatElapsedTime(Number.NaN)).toBe('00:00')
    expect(formatElapsedTime(999)).toBe('00:00')
    expect(formatElapsedTime(5_000)).toBe('00:05')
    expect(formatElapsedTime(65_400)).toBe('01:05')
    expect(formatElapsedTime(165_900)).toBe('02:45')
    expect(formatElapsedTime(3_661_000)).toBe('61:01')
  })
})
