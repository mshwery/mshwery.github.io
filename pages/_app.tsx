import { useEffect, useState } from 'react'
import type { AppProps } from 'next/app'
import { Inter } from 'next/font/google'
import Head from 'next/head'
import { useRouter } from 'next/router'
import {
  isBrewRatioPath,
  loadRandomizedCoffeeRingFavicon,
} from '../lib/coffeeRingFavicon'
import '../styles/globals.css'

const inter = Inter({
  subsets: ['latin'],
  display: 'optional',
  adjustFontFallback: true,
  variable: '--font-inter',
  fallback: [
    '-apple-system',
    'BlinkMacSystemFont',
    'Segoe UI',
    'Roboto',
    'Oxygen',
    'Ubuntu',
    'Cantarell',
    'Helvetica Neue',
    'sans-serif',
  ],
})

const DEFAULT_OG_IMAGE = 'https://www.mattshwery.com/og-image.png'

function MyApp({ Component, pageProps }: AppProps) {
  const { pathname } = useRouter()
  const isBrewRatio = isBrewRatioPath(pathname)
  const [dynamicFavicon, setDynamicFavicon] = useState<string | null>(null)

  useEffect(() => {
    if (isBrewRatio || dynamicFavicon) {
      return
    }
    return loadRandomizedCoffeeRingFavicon(setDynamicFavicon)
  }, [isBrewRatio, dynamicFavicon])

  return (
    <div className={`${inter.variable} ${inter.className}`}>
      <Head>
        {!isBrewRatio && dynamicFavicon && (
          <link
            rel="icon"
            type="image/png"
            sizes="64x64"
            href={dynamicFavicon}
            key="favicon"
          />
        )}
        {!isBrewRatio && !dynamicFavicon && (
          <link rel="icon" href="/favicon.ico" key="favicon" />
        )}
        {!isBrewRatio && !dynamicFavicon && (
          <link
            rel="icon"
            type="image/png"
            sizes="32x32"
            href="/favicon-32x32.png"
            key="favicon-32"
          />
        )}
        {!isBrewRatio && !dynamicFavicon && (
          <link
            rel="icon"
            type="image/png"
            sizes="16x16"
            href="/favicon-16x16.png"
            key="favicon-16"
          />
        )}
        {!isBrewRatio && (
          <link
            rel="apple-touch-icon"
            sizes="180x180"
            href="/apple-touch-icon.png"
            key="apple-touch-icon"
          />
        )}
        <meta
          name="theme-color"
          content="#FAF8F3"
          media="(prefers-color-scheme: light)"
          key="theme-color-light"
        />
        <meta
          name="theme-color"
          content="#161514"
          media="(prefers-color-scheme: dark)"
          key="theme-color-dark"
        />
        <meta property="og:image" content={DEFAULT_OG_IMAGE} key="og:image" />
        <meta
          property="og:image:width"
          content="1200"
          key="og:image:width"
        />
        <meta
          property="og:image:height"
          content="630"
          key="og:image:height"
        />
        <meta
          name="twitter:card"
          content="summary_large_image"
          key="twitter:card"
        />
        <meta
          name="twitter:image"
          content={DEFAULT_OG_IMAGE}
          key="twitter:image"
        />
      </Head>
      <Component {...pageProps} />
    </div>
  )
}

export default MyApp
