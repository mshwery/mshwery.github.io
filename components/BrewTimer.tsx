import * as React from 'react'
import classnames from 'clsx'
import Card from './Card'
import { formatElapsedTime } from '../lib/brewRatio'
import styles from '../styles/BrewRatio.module.css'

const TICK_INTERVAL_MS = 100

const BrewTimer: React.FC = () => {
  const [isRunning, setIsRunning] = React.useState(false)
  const [elapsedMs, setElapsedMs] = React.useState(0)
  const accumulatedMsRef = React.useRef(0)
  const startedAtRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    if (!isRunning) {
      return
    }
    const intervalId = window.setInterval(() => {
      if (startedAtRef.current !== null) {
        setElapsedMs(
          accumulatedMsRef.current + (Date.now() - startedAtRef.current)
        )
      }
    }, TICK_INTERVAL_MS)

    return () => {
      window.clearInterval(intervalId)
    }
  }, [isRunning])

  const handleToggle = React.useCallback(() => {
    if (isRunning) {
      if (startedAtRef.current !== null) {
        accumulatedMsRef.current += Date.now() - startedAtRef.current
        startedAtRef.current = null
      }
      setElapsedMs(accumulatedMsRef.current)
      setIsRunning(false)
    } else {
      startedAtRef.current = Date.now()
      setIsRunning(true)
    }
  }, [isRunning])

  const handleReset = React.useCallback(() => {
    accumulatedMsRef.current = 0
    startedAtRef.current = null
    setIsRunning(false)
    setElapsedMs(0)
  }, [])

  const formattedTime = formatElapsedTime(elapsedMs)
  const hasElapsed = elapsedMs > 0 || isRunning

  return (
    <section aria-label="Brew timer" className={styles.timerWrapper}>
      <Card className={styles.timerCard}>
        <div className={styles.timerInfo}>
          <span className={styles.timerLabel}>Brew timer</span>
          <span
            role="timer"
            aria-live="off"
            aria-label={`Elapsed time ${formattedTime}`}
            className={classnames(styles.timerDisplay, {
              [styles.timerRunning]: isRunning,
            })}
          >
            {formattedTime}
          </span>
        </div>
        <div className={styles.timerActions}>
          <button
            type="button"
            className={classnames(styles.timerButton, styles.timerPrimary, {
              [styles.timerPrimaryActive]: isRunning,
            })}
            onClick={handleToggle}
            aria-label={isRunning ? 'Pause timer' : 'Start timer'}
          >
            {isRunning ? 'Pause' : 'Start'}
          </button>
          <button
            type="button"
            className={styles.timerButton}
            onClick={handleReset}
            disabled={!hasElapsed}
            aria-label="Reset timer"
          >
            Reset
          </button>
        </div>
      </Card>
    </section>
  )
}

export default BrewTimer
