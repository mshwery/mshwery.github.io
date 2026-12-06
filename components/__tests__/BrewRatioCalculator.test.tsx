import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import BrewRatioCalculator from '../BrewRatioCalculator'
import Home from '../../pages/index'

afterEach(() => {
  cleanup()
})

describe('BrewRatioCalculator', () => {
  it('renders ratio options and initial bean/water inputs', () => {
    render(<BrewRatioCalculator />)

    expect(screen.getByRole('button', { name: '1:15' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1:16' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1:17' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1:18' })).toBeInTheDocument()

    const inputs = screen.getAllByRole('spinbutton')
    expect(inputs).toHaveLength(2)
    expect(inputs[0]).toHaveValue(30)
    expect(inputs[1]).toHaveValue(500)
  })

  it('recalculates water when ratio changes', () => {
    render(<BrewRatioCalculator />)

    fireEvent.click(screen.getByRole('button', { name: '1:16' }))

    const inputs = screen.getAllByRole('spinbutton')
    expect(inputs[0]).toHaveValue(30)
    expect(inputs[1]).toHaveValue(480)
  })

  it('recalculates beans when water input changes', () => {
    render(<BrewRatioCalculator />)

    const inputs = screen.getAllByRole('spinbutton')
    fireEvent.change(inputs[1], { target: { value: '340' } })

    expect(inputs[0]).toHaveValue(20)
    expect(inputs[1]).toHaveValue(340)
  })

  it('cycles units and shows disclaimer for cups', () => {
    render(<BrewRatioCalculator />)

    const unitButtons = screen.getAllByRole('button', { name: 'g' })
    expect(unitButtons).toHaveLength(2)

    fireEvent.click(unitButtons[0])
    expect(screen.getByRole('button', { name: 'tbsp' })).toBeInTheDocument()

    fireEvent.click(unitButtons[1])
    expect(screen.getByRole('button', { name: 'fl oz' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'fl oz' }))
    expect(screen.getByRole('button', { name: 'cups' })).toBeInTheDocument()
    expect(screen.getByText(/standard 8 fl oz cups/i)).toBeInTheDocument()
  })
})

describe('Home', () => {
  it('renders the introduction and Brew Ratio link', () => {
    render(<Home />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Matt Shwery/i)
    const brewRatioLink = screen.getByRole('link', { name: 'Brew Ratio' })
    expect(brewRatioLink).toHaveAttribute('href', '/brew-ratio')
  })
})
