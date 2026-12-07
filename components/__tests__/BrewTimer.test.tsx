import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import BrewTimer from '../BrewTimer'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('BrewTimer', () => {
  it('renders at 00:00 with Start enabled and Reset disabled', () => {
    render(<BrewTimer />)

    expect(screen.getByRole('timer')).toHaveTextContent('00:00')
    expect(
      screen.getByRole('button', { name: 'Start timer' })
    ).toBeEnabled()
    expect(
      screen.getByRole('button', { name: 'Reset timer' })
    ).toBeDisabled()
  })

  it('starts, pauses, resumes without losing elapsed time, and resets cleanly', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-06T12:00:00.000Z'))

    render(<BrewTimer />)

    const startButton = screen.getByRole('button', { name: 'Start timer' })
    const resetButton = screen.getByRole('button', { name: 'Reset timer' })

    fireEvent.click(startButton)
    expect(
      screen.getByRole('button', { name: 'Pause timer' })
    ).toHaveTextContent('Pause')
    expect(resetButton).toBeEnabled()

    act(() => {
      vi.advanceTimersByTime(65_200)
    })
    expect(screen.getByRole('timer')).toHaveTextContent('01:05')

    // Pause and verify time freezes
    fireEvent.click(screen.getByRole('button', { name: 'Pause timer' }))
    expect(
      screen.getByRole('button', { name: 'Start timer' })
    ).toHaveTextContent('Start')

    act(() => {
      vi.advanceTimersByTime(10_000)
    })
    expect(screen.getByRole('timer')).toHaveTextContent('01:05')

    // Resume and verify time accumulates from 01:05
    fireEvent.click(screen.getByRole('button', { name: 'Start timer' }))
    act(() => {
      vi.advanceTimersByTime(25_000)
    })
    expect(screen.getByRole('timer')).toHaveTextContent('01:30')

    // Reset back to 00:00
    fireEvent.click(resetButton)
    expect(screen.getByRole('timer')).toHaveTextContent('00:00')
    expect(resetButton).toBeDisabled()
    expect(
      screen.getByRole('button', { name: 'Start timer' })
    ).toBeInTheDocument()
  })
})
