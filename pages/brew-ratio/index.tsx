import * as React from 'react'
import Head from 'next/head'
import { Coffee } from 'react-feather'
import BrewRatioCalculator from '../../components/BrewRatioCalculator'
import BrewTimer from '../../components/BrewTimer'
import Link from '../../components/Link'
import styles from '../../styles/BrewRatio.module.css'

const PAGE_URL = 'https://www.mattshwery.com/brew-ratio'
const PAGE_TITLE = 'Brew Ratio'
const PAGE_DESCRIPTION =
  'A simple coffee-to-water ratio calculator with brew-method presets, shareable recipes, and a minimal pour-over timer.'
const OG_IMAGE = 'https://www.mattshwery.com/brew-ratio/og-image.png'
const OG_IMAGE_ALT = 'Brew Ratio — Coffee-to-water ratio calculator'

function BrewRatio() {
  return (
    <>
      <Head>
        <title>{PAGE_TITLE}</title>
        <meta name="description" content={PAGE_DESCRIPTION} />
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
        <meta
          name="twitter:card"
          content="summary_large_image"
          key="twitter:card"
        />
        <meta name="twitter:site" content="@mshwery" />
        <meta name="twitter:creator" content="@mshwery" />
        <meta name="twitter:title" content={PAGE_TITLE} />
        <meta name="twitter:description" content={PAGE_DESCRIPTION} />
        <meta name="twitter:image" content={OG_IMAGE} key="twitter:image" />
        <meta
          name="twitter:image:alt"
          content={OG_IMAGE_ALT}
          key="twitter:image:alt"
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={PAGE_URL} />
        <meta property="og:title" content={PAGE_TITLE} />
        <meta property="og:description" content={PAGE_DESCRIPTION} />
        <meta property="og:image" content={OG_IMAGE} key="og:image" />
        <meta property="og:image:width" content="1200" key="og:image:width" />
        <meta property="og:image:height" content="630" key="og:image:height" />
        <meta
          property="og:image:alt"
          content={OG_IMAGE_ALT}
          key="og:image:alt"
        />
      </Head>
      <main className={styles.main}>
        <div className={styles.page}>
          <div className={styles.pageIntro}>
            <header className={styles.pageHeader}>
              <Coffee size={28} aria-hidden="true" />
              <h1 className={styles.pageTitle}>Brew Ratio</h1>
            </header>
            <p className={styles.description}>
              Calculate the beans or water you need to make a good cup of
              coffee.
            </p>
          </div>

          <BrewRatioCalculator />
          <BrewTimer />

          <footer className={styles.pageFooter}>
            <span>
              A tiny utility made by{' '}
              <Link className={styles.link} href="/">
                Matt Shwery
              </Link>
            </span>
          </footer>
        </div>
      </main>
    </>
  )
}

export default BrewRatio
