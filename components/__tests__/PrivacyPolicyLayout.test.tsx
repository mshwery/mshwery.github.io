import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import PrivacyPolicyLayout from '../PrivacyPolicyLayout'

afterEach(() => {
  cleanup()
})

describe('PrivacyPolicyLayout', () => {
  it('renders a back link to Brew Ratio and article content', () => {
    render(
      <PrivacyPolicyLayout>
        <h1>Privacy Policy</h1>
        <h2>Analytics &amp; Cookies</h2>
        <p>Runs locally in your browser.</p>
      </PrivacyPolicyLayout>
    )

    const backLink = screen.getByRole('link', { name: /Back to Brew Ratio/i })
    expect(backLink).toHaveAttribute('href', '/brew-ratio')

    expect(screen.getByRole('article')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Privacy Policy')
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Analytics & Cookies')
    expect(screen.getByText('Runs locally in your browser.')).toBeInTheDocument()
  })
})
