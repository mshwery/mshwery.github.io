import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import NotFound from '../pages/404'

afterEach(() => {
  cleanup()
})

describe('NotFound', () => {
  it('renders a 404 heading and link back home', () => {
    render(<NotFound />)

    expect(screen.getByText('404')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/page not found/i)

    const homeLink = screen.getByRole('link', { name: /back home/i })
    expect(homeLink).toHaveAttribute('href', '/')
  })
})
