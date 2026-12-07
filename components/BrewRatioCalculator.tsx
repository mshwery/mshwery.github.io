import * as React from 'react'
import classnames from 'clsx'
import { Check, Link2 } from 'react-feather'
import Card from './Card'
import {
  BEAN_UNITS,
  BREW_PRESETS,
  RATIOS,
  UNIT_LABELS,
  WATER_UNITS,
  buildPresetRecipe,
  calculateBeansFromWater,
  calculateWaterFromBeans,
  convertAmount,
  formatAmount,
  getDefaultRecipeState,
  getNextUnit,
  getPresetById,
  parseRecipeFromSearch,
  serializeRecipeToSearch,
} from '../lib/brewRatio'
import type {
  BrewPreset,
  RatioOption,
  RecipeState,
} from '../lib/brewRatio'
import styles from '../styles/BrewRatio.module.css'

const COPY_FEEDBACK_MS = 2000

interface CalculatorState extends RecipeState {
  beanInput: string
  waterInput: string
}

function toCalculatorState(recipe: RecipeState): CalculatorState {
  return {
    ...recipe,
    beanInput: formatAmount(recipe.beanAmount),
    waterInput: formatAmount(recipe.waterAmount),
  }
}

function replaceUrlWithRecipe(recipe: RecipeState): void {
  if (typeof window === 'undefined') {
    return
  }
  const query = serializeRecipeToSearch(recipe)
  const nextUrl = query
    ? `${window.location.pathname}?${query}${window.location.hash}`
    : `${window.location.pathname}${window.location.hash}`
  window.history.replaceState(null, '', nextUrl)
}

function buildShareableUrl(recipe: RecipeState): string {
  const query = serializeRecipeToSearch(recipe)
  if (typeof window === 'undefined') {
    return query ? `?${query}` : ''
  }
  const base = `${window.location.origin}${window.location.pathname}`
  return query ? `${base}?${query}` : base
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fall through to execCommand fallback.
    }
  }

  if (typeof document === 'undefined') {
    return false
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

const BrewRatioCalculator: React.FC = () => {
  const ratioLabelId = React.useId()
  const beansInputId = React.useId()
  const waterInputId = React.useId()

  const [state, setState] = React.useState<CalculatorState>(() =>
    toCalculatorState(getDefaultRecipeState())
  )
  const [copyStatus, setCopyStatus] = React.useState<'idle' | 'copied'>('idle')
  const copyTimerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    const applyFromLocation = () => {
      const parsed = parseRecipeFromSearch(window.location.search)
      if (parsed) {
        setState(toCalculatorState(parsed))
      }
    }

    applyFromLocation()
    window.addEventListener('popstate', applyFromLocation)
    return () => {
      window.removeEventListener('popstate', applyFromLocation)
    }
  }, [])

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const commitState = React.useCallback((next: CalculatorState) => {
    setState(next)
    replaceUrlWithRecipe(next)
  }, [])

  const applyPreset = React.useCallback(
    (preset: BrewPreset) => {
      const nextRecipe = buildPresetRecipe(
        preset,
        state.beanUnit,
        state.waterUnit
      )
      commitState(toCalculatorState(nextRecipe))
    },
    [commitState, state.beanUnit, state.waterUnit]
  )

  const updateWater = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const raw = event.target.value
      if (raw.trim() === '') {
        commitState({
          ...state,
          beanAmount: null,
          waterAmount: null,
          beanInput: '',
          waterInput: '',
          activePreset: null,
        })
        return
      }
      const amount = Number(raw)
      if (!Number.isFinite(amount) || amount < 0) {
        return
      }
      const beans = calculateBeansFromWater(
        amount,
        state.waterUnit,
        state.beanUnit,
        state.ratio
      )
      if (!Number.isFinite(beans)) {
        return
      }
      commitState({
        ...state,
        waterAmount: amount,
        waterInput: raw,
        beanAmount: beans,
        beanInput: formatAmount(beans),
        activePreset: null,
      })
    },
    [commitState, state]
  )

  const updateBeans = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const raw = event.target.value
      if (raw.trim() === '') {
        commitState({
          ...state,
          beanAmount: null,
          waterAmount: null,
          beanInput: '',
          waterInput: '',
          activePreset: null,
        })
        return
      }
      const amount = Number(raw)
      if (!Number.isFinite(amount) || amount < 0) {
        return
      }
      const water = calculateWaterFromBeans(
        amount,
        state.beanUnit,
        state.waterUnit,
        state.ratio
      )
      if (!Number.isFinite(water)) {
        return
      }
      commitState({
        ...state,
        beanAmount: amount,
        beanInput: raw,
        waterAmount: water,
        waterInput: formatAmount(water),
        activePreset: null,
      })
    },
    [commitState, state]
  )

  const cycleBeanUnit = React.useCallback(() => {
    const nextUnit = getNextUnit(BEAN_UNITS, state.beanUnit)
    if (state.beanAmount === null) {
      commitState({
        ...state,
        beanUnit: nextUnit,
      })
      return
    }
    const converted = convertAmount(
      state.beanAmount,
      state.beanUnit,
      nextUnit,
      'beans'
    )
    commitState({
      ...state,
      beanUnit: nextUnit,
      beanAmount: converted,
      beanInput: formatAmount(converted),
    })
  }, [commitState, state])

  const cycleWaterUnit = React.useCallback(() => {
    const nextUnit = getNextUnit(WATER_UNITS, state.waterUnit)
    if (state.waterAmount === null) {
      commitState({
        ...state,
        waterUnit: nextUnit,
      })
      return
    }
    const converted = convertAmount(
      state.waterAmount,
      state.waterUnit,
      nextUnit,
      'water'
    )
    commitState({
      ...state,
      waterUnit: nextUnit,
      waterAmount: converted,
      waterInput: formatAmount(converted),
    })
  }, [commitState, state])

  const updateRatio = React.useCallback(
    (newRatio: RatioOption) => {
      if (state.beanAmount === null) {
        commitState({
          ...state,
          ratio: newRatio,
          activePreset: null,
        })
        return
      }
      const water = calculateWaterFromBeans(
        state.beanAmount,
        state.beanUnit,
        state.waterUnit,
        newRatio
      )
      commitState({
        ...state,
        ratio: newRatio,
        waterAmount: water,
        waterInput: formatAmount(water),
        activePreset: null,
      })
    },
    [commitState, state]
  )

  const handleCopyLink = React.useCallback(async () => {
    const url = buildShareableUrl(state)
    const copied = await copyTextToClipboard(url)
    if (copied) {
      setCopyStatus('copied')
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopyStatus('idle')
        copyTimerRef.current = null
      }, COPY_FEEDBACK_MS)
    }
  }, [state])

  const nextBeanUnit = getNextUnit(BEAN_UNITS, state.beanUnit)
  const nextWaterUnit = getNextUnit(WATER_UNITS, state.waterUnit)
  const activePresetObj = getPresetById(state.activePreset)

  const summaryParts: string[] = []
  if (activePresetObj) {
    summaryParts.push(activePresetObj.label)
  }
  summaryParts.push(state.ratio)
  if (state.beanAmount !== null && state.waterAmount !== null) {
    summaryParts.push(
      `${formatAmount(state.beanAmount)} ${UNIT_LABELS[state.beanUnit]} / ${formatAmount(state.waterAmount)} ${UNIT_LABELS[state.waterUnit]}`
    )
  }

  return (
    <div className={styles.calculatorStack}>
      <div
        role="group"
        aria-label="Brew method presets"
        className={styles.presets}
      >
        {BREW_PRESETS.map((preset) => {
          const isSelected = state.activePreset === preset.id
          return (
            <button
              type="button"
              key={preset.id}
              aria-pressed={isSelected}
              className={classnames(styles.presetPill, {
                [styles.presetSelected]: isSelected,
              })}
              onClick={() => applyPreset(preset)}
            >
              {preset.label}
            </button>
          )
        })}
      </div>

      <Card className={styles.calculator}>
        <div className={classnames(styles.section, styles.ratio)}>
          <span
            id={ratioLabelId}
            className={classnames(styles.label, styles.inline)}
          >
            Ratio
          </span>
          <div
            role="group"
            aria-labelledby={ratioLabelId}
            className={classnames(
              styles.inputContainer,
              styles.inline,
              styles.pills
            )}
          >
            {RATIOS.map((ratio) => (
              <button
                type="button"
                key={ratio}
                aria-pressed={ratio === state.ratio}
                className={classnames(styles.pill, {
                  [styles.selected]: ratio === state.ratio,
                })}
                onClick={() => updateRatio(ratio)}
              >
                {ratio}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <label htmlFor={beansInputId} className={styles.label}>
            Beans
          </label>
          <div className={styles.inputContainer}>
            <input
              id={beansInputId}
              className={styles.numberInput}
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              value={state.beanInput}
              onChange={updateBeans}
            />
            <button
              type="button"
              className={styles.unitSpinner}
              aria-label={`Beans unit: ${UNIT_LABELS[state.beanUnit]}, switch to ${UNIT_LABELS[nextBeanUnit]}`}
              onClick={cycleBeanUnit}
            >
              {UNIT_LABELS[state.beanUnit]}
            </button>
          </div>
        </div>

        <div className={styles.section}>
          <label htmlFor={waterInputId} className={styles.label}>
            Water
          </label>
          <div className={styles.inputContainer}>
            <input
              id={waterInputId}
              className={styles.numberInput}
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              value={state.waterInput}
              onChange={updateWater}
            />
            <button
              type="button"
              className={styles.unitSpinner}
              aria-label={`Water unit: ${UNIT_LABELS[state.waterUnit]}, switch to ${UNIT_LABELS[nextWaterUnit]}`}
              onClick={cycleWaterUnit}
            >
              {UNIT_LABELS[state.waterUnit]}
            </button>
          </div>
          {state.waterUnit === 'cup' && (
            <p className={styles.subText}>
              <small>
                * standard 8 fl oz cups, unlike some coffee machines
              </small>
            </p>
          )}
          {state.activePreset === 'iced-pour-over' &&
            state.waterAmount !== null && (
              <p className={styles.subText}>
                <small>
                  * flash brew split: ~{formatAmount(state.waterAmount * 0.6)}{' '}
                  {UNIT_LABELS[state.waterUnit]} hot water +{' '}
                  {formatAmount(state.waterAmount * 0.4)}{' '}
                  {UNIT_LABELS[state.waterUnit]} ice
                </small>
              </p>
            )}
        </div>

        <div className={classnames(styles.section, styles.shareBar)}>
          <span className={styles.recipeSummary}>
            {summaryParts.join(' · ')}
          </span>
          <button
            type="button"
            className={classnames(styles.copyButton, {
              [styles.copyButtonCopied]: copyStatus === 'copied',
            })}
            onClick={handleCopyLink}
          >
            {copyStatus === 'copied' ? (
              <>
                <Check size={14} aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Link2 size={14} aria-hidden="true" />
                <span>Copy link</span>
              </>
            )}
          </button>
          <span className={styles.srOnly} role="status" aria-live="polite">
            {copyStatus === 'copied' ? 'Recipe link copied to clipboard' : ''}
          </span>
        </div>
      </Card>
    </div>
  )
}

export default BrewRatioCalculator
