import * as React from 'react'
import Head from 'next/head'
import { ArrowLeft, Coffee } from 'react-feather'
import Link from './Link'
import styles from './PrivacyPolicyLayout.module.css'

interface Props {
  title?: string
  description?: string
  children?: React.ReactNode
}

const PAGE_URL = 'https://www.mattshwery.com/brew-ratio/privacy-policy'
const DEFAULT_TITLE = 'Privacy Policy | Brew Ratio'
const DEFAULT_DESCRIPTION =
  'Privacy policy for Brew Ratio, a static browser-based coffee ratio calculator by Matt Shwery.'
const OG_IMAGE = 'https://www.mattshwery.com/brew-ratio/og-image.png'
const OG_IMAGE_ALT = 'Brew Ratio — Coffee-to-water ratio calculator'

const PrivacyPolicyLayout: React.FC<Props> = ({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  children,
}) => {
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={PAGE_URL} />
        <link rel="icon" href="/brew-ratio/favicon.ico" key="favicon" />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/brew-ratio/favicon-32x32.png"
          key="favicon-32"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/brew-ratio/favicon-16x16.png"
          key="favicon-16"
        />
        <link
          rel="icon"
          type="image/svg+xml"
          sizes="any"
          href="/brew-ratio/favicon.svg"
          key="favicon-svg"
        />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/brew-ratio/apple-touch-icon.png"
          key="apple-touch-icon"
        />
        <link rel="manifest" href="/brew-ratio/site.webmanifest" />
        <link
          rel="mask-icon"
          href="/brew-ratio/safari-pinned-tab.svg"
          color="#8f4e20"
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={PAGE_URL} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={OG_IMAGE} key="og:image" />
        <meta property="og:image:width" content="1200" key="og:image:width" />
        <meta property="og:image:height" content="630" key="og:image:height" />
        <meta
          property="og:image:alt"
          content={OG_IMAGE_ALT}
          key="og:image:alt"
        />
        <meta
          name="twitter:card"
          content="summary_large_image"
          key="twitter:card"
        />
        <meta name="twitter:site" content="@mshwery" />
        <meta name="twitter:creator" content="@mshwery" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={OG_IMAGE} key="twitter:image" />
        <meta
          name="twitter:image:alt"
          content={OG_IMAGE_ALT}
          key="twitter:image:alt"
        />
      </Head>
      <main className={styles.main}>
        <div className={styles.container}>
          <nav className={styles.nav} aria-label="Back navigation">
            <Link className={styles.backLink} href="/brew-ratio">
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Back to Brew Ratio</span>
            </Link>
          </nav>

          <article className={styles.article}>
            <div className={styles.brand}>
              <Coffee size={18} aria-hidden="true" />
              <span>Brew Ratio</span>
            </div>
            <div className={styles.content}>{children}</div>
          </article>

          <footer className={styles.footer}>
            <span>
              Made by{' '}
              <Link className={styles.footerLink} href="/">
                Matt Shwery
              </Link>
            </span>
            <Link className={styles.footerLink} href="/brew-ratio">
              Open Brew Ratio calculator
            </Link>
          </footer>
        </div>
      </main>
    </>
  )
}

export default PrivacyPolicyLayout
