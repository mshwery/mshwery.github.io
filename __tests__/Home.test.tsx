import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import Home from '../pages/index'

afterEach(() => {
  cleanup()
})

describe('Home page', () => {
  it('renders name, intro, work history, projects, and social links', () => {
    render(<Home />)

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Matt Shwery'
    )
    expect(
      screen.getByText(/Engineer and builder in San Francisco/i)
    ).toBeInTheDocument()

    const spacexsiLinks = screen.getAllByRole('link', { name: 'SpaceXSI' })
    expect(spacexsiLinks).toHaveLength(2)
    for (const link of spacexsiLinks) {
      expect(link).toHaveAttribute('href', 'https://spacexsi.com/')
      expect(link).toHaveAttribute('target', '_blank')
      expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
    expect(screen.getByText('Cursor')).toBeInTheDocument()
    expect(screen.getByText('Koala')).toBeInTheDocument()
    expect(screen.getByText('Segment')).toBeInTheDocument()

    expect(screen.getByRole('link', { name: 'Brew Ratio' })).toHaveAttribute(
      'href',
      '/brew-ratio'
    )
    expect(screen.getByRole('link', { name: 'Minimalist' })).toHaveAttribute(
      'href',
      'https://www.getminimalist.com/'
    )
    expect(
      screen.getByText('Simple shareable to-dos, built eons ago')
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('link', { name: /koala/i })
    ).not.toBeInTheDocument()

    expect(screen.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
      'href',
      'https://github.com/mshwery'
    )
    expect(screen.getByRole('link', { name: 'X (Twitter)' })).toHaveAttribute(
      'href',
      'https://x.com/mshwery'
    )
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/mshwery'
    )
  })
})
