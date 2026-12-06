import * as React from 'react'
import classnames from 'clsx'
import convertUnits from 'convert-units'
import Card from './Card'
import styles from '../styles/BrewRatio.module.css'

type Unit = 'g' | 'Tbs' | 'oz' | 'fl-oz' | 'cup'
type BeanUnit = Exclude<Unit, 'fl-oz' | 'cup'>
type WaterUnit = Exclude<Unit, 'Tbs' | 'oz'>

const beanUnits: Array<BeanUnit> = ['g', 'Tbs', 'oz']
const waterUnits: Array<WaterUnit> = ['g', 'fl-oz', 'cup']

const unitMap: Record<Unit, string> = {
  'g': 'g',
  'Tbs': 'tbsp',
  'oz': 'oz',
  'cup': 'cups',
  'fl-oz': 'fl oz'
}

function getNextUnit<T extends Unit>(array: T[], currentItem: T): T {
  const nextIndex = array.findIndex(unit => unit === currentItem) + 1
  const maxIndex = array.length - 1
  const index = nextIndex > maxIndex ? 0 : nextIndex
  return array[index]
}

const massUnits = convertUnits().possibilities('mass')

/**
 * Convert an amount from one unit to another.
 * Handles rough conversion from mass to volume and back, based on the `type`
 */
function convert(amount: number, from: Unit, to: Unit, type: 'water' | 'beans') {
  const newAmount = convertUnits(amount).from(from)
  if (newAmount.possibilities().includes(to)) {
    return newAmount.to(to)
  }

  const fromMass = massUnits.includes(from)
  let anchorUnit: Parameters<ReturnType<typeof convertUnits>['to']>[0]
  let anchor: number

  if (type === 'water') {
    // water is roughly 1 gram to 1 ml
    anchor = newAmount.to(fromMass ? 'g' : 'ml')
    anchorUnit = fromMass ? 'ml' : 'g'
  } else {
    // coffee is roughly 4-7 grams per Tbs, so let's assume 5 for simplicity
    anchor = newAmount.to(fromMass ? 'g' : 'Tbs')
    anchor = fromMass ? anchor / 5 : anchor * 5
    anchorUnit = fromMass ? 'Tbs' : 'g'
  }

  return convertUnits(anchor).from(anchorUnit).to(to)
}

const ratios = ['1:15', '1:16', '1:17', '1:18'] as const
const defaultRatio = ratios[2]
const defaultBeansGrams = 30

function parseRatio(ratio: string): number {
  const [, multiplier] = ratio.split(':')
  return Number(multiplier)
}

const defaultWaterGrams = defaultBeansGrams * parseRatio(defaultRatio)

function formatAmount(amount: number | null): string {
  if (amount === null || !Number.isFinite(amount)) {
    return ''
  }
  return String(Number(amount.toFixed(2)))
}

const BrewRatioCalculator: React.FC = () => {
  const ratioLabelId = React.useId()
  const beansInputId = React.useId()
  const waterInputId = React.useId()
  const [beanUnit, setBeanUnit] = React.useState<BeanUnit>('g')
  const [waterUnit, setWaterUnit] = React.useState<WaterUnit>('g')
  const [beanAmount, setBeanAmount] = React.useState<number | null>(defaultBeansGrams)
  const [waterAmount, setWaterAmount] = React.useState<number | null>(defaultWaterGrams)
  const [beanInput, setBeanInput] = React.useState<string>(String(defaultBeansGrams))
  const [waterInput, setWaterInput] = React.useState<string>(String(defaultWaterGrams))
  const [selectedRatio, setRatio] = React.useState<string>(defaultRatio)

  const updateWater = React.useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value
    if (raw.trim() === '') {
      setWaterInput('')
      setWaterAmount(null)
      setBeanAmount(null)
      setBeanInput('')
      return
    }
    const amount = Number(raw)
    if (!Number.isFinite(amount) || amount < 0) {
      return
    }
    const ratio = parseRatio(selectedRatio)
    const gramsOfWater = convert(amount, waterUnit, 'g', 'water')
    const gramsOfBeans = Math.round(gramsOfWater / ratio)
    const beans = convert(gramsOfBeans, 'g', beanUnit, 'beans')
    if (!Number.isFinite(beans)) {
      return
    }
    setWaterInput(raw)
    setWaterAmount(amount)
    setBeanAmount(beans)
    setBeanInput(formatAmount(beans))
  }, [selectedRatio, beanUnit, waterUnit])

  const updateBeans = React.useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value
    if (raw.trim() === '') {
      setBeanInput('')
      setBeanAmount(null)
      setWaterAmount(null)
      setWaterInput('')
      return
    }
    const amount = Number(raw)
    if (!Number.isFinite(amount) || amount < 0) {
      return
    }
    const ratio = parseRatio(selectedRatio)
    const gramsOfBeans = convert(amount, beanUnit, 'g', 'beans')
    const gramsOfWater = Math.round(gramsOfBeans * ratio)
    const water = convert(gramsOfWater, 'g', waterUnit, 'water')
    if (!Number.isFinite(water)) {
      return
    }
    setBeanInput(raw)
    setBeanAmount(amount)
    setWaterAmount(water)
    setWaterInput(formatAmount(water))
  }, [selectedRatio, beanUnit, waterUnit])

  const cycleBeanUnit = React.useCallback(() => {
    const unit = getNextUnit(beanUnits, beanUnit)
    setBeanUnit(unit)
    if (beanAmount !== null) {
      const amount = convert(beanAmount, beanUnit, unit, 'beans')
      setBeanAmount(amount)
      setBeanInput(formatAmount(amount))
    }
  }, [beanAmount, beanUnit])

  const cycleWaterUnit = React.useCallback(() => {
    const unit = getNextUnit(waterUnits, waterUnit)
    setWaterUnit(unit)
    if (waterAmount !== null) {
      const amount = convert(waterAmount, waterUnit, unit, 'water')
      setWaterAmount(amount)
      setWaterInput(formatAmount(amount))
    }
  }, [waterAmount, waterUnit])

  const updateRatio = React.useCallback((newRatio: string) => {
    setRatio(newRatio)
    if (beanAmount !== null) {
      const ratio = parseRatio(newRatio)
      const gramsOfBeans = convert(beanAmount, beanUnit, 'g', 'beans')
      const gramsOfWater = Math.round(gramsOfBeans * ratio)
      const water = convert(gramsOfWater, 'g', waterUnit, 'water')
      setWaterAmount(water)
      setWaterInput(formatAmount(water))
    }
  }, [beanAmount, beanUnit, waterUnit])

  const nextBeanUnit = getNextUnit(beanUnits, beanUnit)
  const nextWaterUnit = getNextUnit(waterUnits, waterUnit)

  return (
    <Card className={styles.calculator}>
      <div className={classnames(styles.section, styles.ratio)}>
        <span id={ratioLabelId} className={classnames(styles.label, styles.inline)}>Ratio</span>
        <div
          role="group"
          aria-labelledby={ratioLabelId}
          className={classnames(styles.inputContainer, styles.inline, styles.pills)}
        >
          {ratios.map(ratio => (
            <button
              type="button"
              key={ratio}
              aria-pressed={ratio === selectedRatio}
              className={classnames(styles.pill, { [styles.selected]: ratio === selectedRatio })}
              onClick={() => updateRatio(ratio)}
            >
              {ratio}
            </button>
          ))}
        </div>
      </div>
      
      <div className={styles.section}>
        <label htmlFor={beansInputId} className={styles.label}>Beans</label>
        <div className={styles.inputContainer}>
          <input
            id={beansInputId}
            className={styles.numberInput}
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={beanInput}
            onChange={updateBeans}
          />
          <button
            type="button"
            className={styles.unitSpinner}
            aria-label={`Beans unit: ${unitMap[beanUnit]}, switch to ${unitMap[nextBeanUnit]}`}
            onClick={cycleBeanUnit}
          >
            {unitMap[beanUnit]}
          </button>
        </div>
      </div>

      <div className={styles.section}>
        <label htmlFor={waterInputId} className={styles.label}>Water</label>
        <div className={styles.inputContainer}>
          <input
            id={waterInputId}
            className={styles.numberInput}
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={waterInput}
            onChange={updateWater}
          />
          <button
            type="button"
            className={styles.unitSpinner}
            aria-label={`Water unit: ${unitMap[waterUnit]}, switch to ${unitMap[nextWaterUnit]}`}
            onClick={cycleWaterUnit}
          >
            {unitMap[waterUnit]}
          </button>
        </div>
        {waterUnit === 'cup' && (
          <p className={styles.subText}>
            <small>* standard 8 fl oz cups, unlike some coffee machines</small>
          </p>
        )}
      </div>
    </Card>
  )
}

export default BrewRatioCalculator