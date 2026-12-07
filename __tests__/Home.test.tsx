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
      screen.getByText(/Software engineer and product builder in San Francisco/i)
    ).toBeInTheDocument()

    const spacexsiLink = screen.getByRole('link', { name: 'SpaceXSI' })
    expect(spacexsiLink).toHaveAttribute('href', 'https://spacexsi.com/')
    expect(spacexsiLink).toHaveAttribute('target', '_blank')
    expect(spacexsiLink).toHaveAttribute('rel', 'noopener noreferrer')

    const workSection = screen.getByRole('region', { name: 'Work' })
    expect(workSection).toHaveTextContent('SpaceXSI')
    expect(workSection.querySelector('a')).toBeNull()

    expect(screen.getByText('Cursor')).toBeInTheDocument()
    expect(screen.getByText('Koala')).toBeInTheDocument()
    expect(screen.getByText('Segment')).toBeInTheDocument()

    const projectsSection = screen.getByRole('region', { name: 'Projects' })
    const projectArrows = projectsSection.querySelectorAll('svg')
    expect(projectArrows).toHaveLength(2)
    projectArrows.forEach((svg) => {
      expect(svg).toHaveAttribute('width', '14')
      expect(svg).toHaveAttribute('height', '14')
      expect(svg).toHaveAttribute('viewBox', '0 0 14 14')
      expect(svg.parentElement).toHaveAttribute('aria-hidden', 'true')
    })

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
