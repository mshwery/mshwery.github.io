import type { AppProps } from 'next/app'
import { Inter } from 'next/font/google'
import Head from 'next/head'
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
  return (
    <div className={`${inter.variable} ${inter.className}`}>
      <Head>
        <link rel="icon" href="/favicon.ico" key="favicon" />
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
