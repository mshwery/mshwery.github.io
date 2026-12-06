import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import BrewRatioCalculator from '../BrewRatioCalculator'
import Home from '../../pages/index'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BrewRatioCalculator', () => {
  it('renders ratio options and consistent initial 1:17 bean/water inputs', () => {
    render(<BrewRatioCalculator />)

    expect(screen.getByRole('button', { name: '1:15' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1:16' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1:17' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1:18' })).toBeInTheDocument()

    const inputs = screen.getAllByRole('spinbutton')
    expect(inputs).toHaveLength(2)
    expect(inputs[0]).toHaveValue(30)
    expect(inputs[1]).toHaveValue(510)

    fireEvent.click(screen.getByRole('button', { name: '1:17' }))
    expect(inputs[0]).toHaveValue(30)
    expect(inputs[1]).toHaveValue(510)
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

  it('clears both inputs cleanly without controlled/uncontrolled warnings', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<BrewRatioCalculator />)

    const [beansInput, waterInput] = screen.getAllByRole('spinbutton')

    fireEvent.change(beansInput, { target: { value: '' } })
    expect(beansInput).toHaveValue(null)
    expect(waterInput).toHaveValue(null)

    fireEvent.click(screen.getByRole('button', { name: '1:16' }))
    expect(beansInput).toHaveValue(null)
    expect(waterInput).toHaveValue(null)

    fireEvent.change(beansInput, { target: { value: '25' } })
    expect(beansInput).toHaveValue(25)
    expect(waterInput).toHaveValue(400)

    fireEvent.change(waterInput, { target: { value: '' } })
    expect(beansInput).toHaveValue(null)
    expect(waterInput).toHaveValue(null)

    const [beanUnitButton, waterUnitButton] = screen.getAllByRole('button', { name: 'g' })
    fireEvent.click(beanUnitButton)
    fireEvent.click(waterUnitButton)
    expect(beansInput).toHaveValue(null)
    expect(waterInput).toHaveValue(null)

    expect(errorSpy).not.toHaveBeenCalled()
  })

  it('uses decimal inputMode without integer pattern and supports decimals across units', () => {
    render(<BrewRatioCalculator />)

    const [beansInput, waterInput] = screen.getAllByRole('spinbutton')
    expect(beansInput).toHaveAttribute('inputmode', 'decimal')
    expect(waterInput).toHaveAttribute('inputmode', 'decimal')
    expect(beansInput).not.toHaveAttribute('pattern')
    expect(waterInput).not.toHaveAttribute('pattern')

    const [beanUnitButton, waterUnitButton] = screen.getAllByRole('button', { name: 'g' })

    // tbsp
    fireEvent.click(beanUnitButton)
    expect(screen.getByRole('button', { name: 'tbsp' })).toBeInTheDocument()
    fireEvent.change(beansInput, { target: { value: '1.5' } })
    expect(beansInput).toHaveValue(1.5)
    expect(waterInput).toHaveValue(128)

    // oz
    fireEvent.click(screen.getByRole('button', { name: 'tbsp' }))
    expect(screen.getByRole('button', { name: 'oz' })).toBeInTheDocument()
    fireEvent.change(beansInput, { target: { value: '0.5' } })
    expect(beansInput).toHaveValue(0.5)
    expect(waterInput).toHaveValue(241)

    // preserve intermediate decimal string like 1.0 while typing 1.05
    fireEvent.change(beansInput, { target: { value: '1.0' } })
    expect((beansInput as HTMLInputElement).value).toBe('1.0')
    fireEvent.change(beansInput, { target: { value: '1.05' } })
    expect(beansInput).toHaveValue(1.05)

    // switch beans back to g to check water decimal units clearly
    fireEvent.click(screen.getByRole('button', { name: 'oz' }))
    expect(screen.getAllByRole('button', { name: 'g' })).toHaveLength(2)

    // fl oz
    fireEvent.click(waterUnitButton)
    expect(screen.getByRole('button', { name: 'fl oz' })).toBeInTheDocument()
    fireEvent.change(waterInput, { target: { value: '16.5' } })
    expect(waterInput).toHaveValue(16.5)
    expect(beansInput).toHaveValue(29)

    // cups
    fireEvent.click(screen.getByRole('button', { name: 'fl oz' }))
    expect(screen.getByRole('button', { name: 'cups' })).toBeInTheDocument()
    fireEvent.change(waterInput, { target: { value: '2.5' } })
    expect(waterInput).toHaveValue(2.5)
    expect(beansInput).toHaveValue(35)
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
