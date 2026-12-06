import type { AppProps } from 'next/app'
import Head from 'next/head'
import '../styles/globals.css'

function MyApp({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <link rel="icon" href="/favicon.ico" key="favicon" />
        <meta name="theme-color" content="#ffffff" key="theme-color" />
      </Head>
      <Component {...pageProps} />
    </>
  )
}

export default MyApp
