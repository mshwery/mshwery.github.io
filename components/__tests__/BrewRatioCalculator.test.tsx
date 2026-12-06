import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import BrewRatioCalculator from '../BrewRatioCalculator'
import Home from '../../pages/index'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('BrewRatioCalculator', () => {
  it('renders ratio options with aria-pressed and labeled bean/water inputs', () => {
    render(<BrewRatioCalculator />)

    expect(screen.getByRole('group', { name: 'Ratio' })).toBeInTheDocument()

    const ratio15 = screen.getByRole('button', { name: '1:15' })
    const ratio16 = screen.getByRole('button', { name: '1:16' })
    const ratio17 = screen.getByRole('button', { name: '1:17' })
    const ratio18 = screen.getByRole('button', { name: '1:18' })

    expect(ratio15).toHaveAttribute('aria-pressed', 'false')
    expect(ratio16).toHaveAttribute('aria-pressed', 'false')
    expect(ratio17).toHaveAttribute('aria-pressed', 'true')
    expect(ratio18).toHaveAttribute('aria-pressed', 'false')

    const beansInput = screen.getByLabelText('Beans')
    const waterInput = screen.getByLabelText('Water')
    expect(beansInput).toHaveValue(30)
    expect(waterInput).toHaveValue(510)
    expect(screen.getByRole('spinbutton', { name: 'Beans' })).toBe(beansInput)
    expect(screen.getByRole('spinbutton', { name: 'Water' })).toBe(waterInput)

    fireEvent.click(ratio17)
    expect(ratio17).toHaveAttribute('aria-pressed', 'true')
    expect(beansInput).toHaveValue(30)
    expect(waterInput).toHaveValue(510)
  })

  it('recalculates water and updates aria-pressed when ratio changes', () => {
    render(<BrewRatioCalculator />)

    const ratio16 = screen.getByRole('button', { name: '1:16' })
    const ratio17 = screen.getByRole('button', { name: '1:17' })
    fireEvent.click(ratio16)

    expect(ratio16).toHaveAttribute('aria-pressed', 'true')
    expect(ratio17).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByLabelText('Beans')).toHaveValue(30)
    expect(screen.getByLabelText('Water')).toHaveValue(480)
  })

  it('recalculates beans when water input changes', () => {
    render(<BrewRatioCalculator />)

    const beansInput = screen.getByLabelText('Beans')
    const waterInput = screen.getByLabelText('Water')
    fireEvent.change(waterInput, { target: { value: '340' } })

    expect(beansInput).toHaveValue(20)
    expect(waterInput).toHaveValue(340)
  })

  it('clears both inputs cleanly without controlled/uncontrolled warnings', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<BrewRatioCalculator />)

    const beansInput = screen.getByLabelText('Beans')
    const waterInput = screen.getByLabelText('Water')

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

    const beanUnitButton = screen.getByRole('button', { name: /beans unit/i })
    const waterUnitButton = screen.getByRole('button', { name: /water unit/i })
    fireEvent.click(beanUnitButton)
    fireEvent.click(waterUnitButton)
    expect(beansInput).toHaveValue(null)
    expect(waterInput).toHaveValue(null)

    expect(errorSpy).not.toHaveBeenCalled()
  })

  it('uses decimal inputMode without integer pattern and supports decimals across units', () => {
    render(<BrewRatioCalculator />)

    const beansInput = screen.getByLabelText('Beans')
    const waterInput = screen.getByLabelText('Water')
    expect(beansInput).toHaveAttribute('inputmode', 'decimal')
    expect(waterInput).toHaveAttribute('inputmode', 'decimal')
    expect(beansInput).not.toHaveAttribute('pattern')
    expect(waterInput).not.toHaveAttribute('pattern')

    const beanUnitButton = screen.getByRole('button', { name: 'Beans unit: g, switch to tbsp' })
    const waterUnitButton = screen.getByRole('button', { name: 'Water unit: g, switch to fl oz' })

    // tbsp
    fireEvent.click(beanUnitButton)
    expect(screen.getByRole('button', { name: 'Beans unit: tbsp, switch to oz' })).toHaveTextContent('tbsp')
    fireEvent.change(beansInput, { target: { value: '1.5' } })
    expect(beansInput).toHaveValue(1.5)
    expect(waterInput).toHaveValue(128)

    // oz
    fireEvent.click(beanUnitButton)
    expect(screen.getByRole('button', { name: 'Beans unit: oz, switch to g' })).toHaveTextContent('oz')
    fireEvent.change(beansInput, { target: { value: '0.5' } })
    expect(beansInput).toHaveValue(0.5)
    expect(waterInput).toHaveValue(241)

    // preserve intermediate decimal string like 1.0 while typing 1.05
    fireEvent.change(beansInput, { target: { value: '1.0' } })
    expect((beansInput as HTMLInputElement).value).toBe('1.0')
    fireEvent.change(beansInput, { target: { value: '1.05' } })
    expect(beansInput).toHaveValue(1.05)

    // switch beans back to g to check water decimal units clearly
    fireEvent.click(beanUnitButton)
    expect(screen.getByRole('button', { name: 'Beans unit: g, switch to tbsp' })).toHaveTextContent('g')

    // fl oz
    fireEvent.click(waterUnitButton)
    expect(screen.getByRole('button', { name: 'Water unit: fl oz, switch to cups' })).toHaveTextContent('fl oz')
    fireEvent.change(waterInput, { target: { value: '16.5' } })
    expect(waterInput).toHaveValue(16.5)
    expect(beansInput).toHaveValue(29)

    // cups
    fireEvent.click(waterUnitButton)
    expect(screen.getByRole('button', { name: 'Water unit: cups, switch to g' })).toHaveTextContent('cups')
    fireEvent.change(waterInput, { target: { value: '2.5' } })
    expect(waterInput).toHaveValue(2.5)
    expect(beansInput).toHaveValue(35)
  })

  it('cycles units with descriptive aria-labels and shows disclaimer for cups', () => {
    render(<BrewRatioCalculator />)

    const beanUnitButton = screen.getByRole('button', { name: 'Beans unit: g, switch to tbsp' })
    const waterUnitButton = screen.getByRole('button', { name: 'Water unit: g, switch to fl oz' })
    expect(beanUnitButton).toHaveTextContent('g')
    expect(waterUnitButton).toHaveTextContent('g')

    fireEvent.click(beanUnitButton)
    expect(beanUnitButton).toHaveAccessibleName('Beans unit: tbsp, switch to oz')
    expect(beanUnitButton).toHaveTextContent('tbsp')

    fireEvent.click(waterUnitButton)
    expect(waterUnitButton).toHaveAccessibleName('Water unit: fl oz, switch to cups')
    expect(waterUnitButton).toHaveTextContent('fl oz')

    fireEvent.click(waterUnitButton)
    expect(waterUnitButton).toHaveAccessibleName('Water unit: cups, switch to g')
    expect(waterUnitButton).toHaveTextContent('cups')
    expect(screen.getByText(/standard 8 fl oz cups/i)).toBeInTheDocument()

    fireEvent.click(waterUnitButton)
    expect(waterUnitButton).toHaveAccessibleName('Water unit: g, switch to fl oz')
    expect(waterUnitButton).toHaveTextContent('g')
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
